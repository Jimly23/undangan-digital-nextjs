'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import jsQR from 'jsqr'
import {
  ArrowLeft, Camera, CameraOff, CheckCircle2, AlertTriangle, XCircle,
  QrCode, RefreshCw, Users, BarChart3, Moon, Sun, Menu, Globe, Sparkles, Clock, ImageUp
} from 'lucide-react'
import '../../../admin/admin.css'
import { api } from '../../../../api/api'

type AdminTheme = 'dark' | 'white'

interface AttendanceStats {
  total_guests: number
  rsvp_hadir: number
  rsvp_tidak_hadir: number
  actual_attendance: number
  belum_checkin: number
}

interface ScanOutcome {
  status: 'success' | 'already' | 'error'
  message: string
  nama_tamu?: string
  checked_in_at?: string | null
  undangan_label?: string
  scanned_at: string
}

export default function CheckInScannerPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const slug = params.slug as string
  const token = searchParams.get('token')

  const [theme, setTheme] = useState<AdminTheme>('dark')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [undangan, setUndangan] = useState<any>(null)
  const [stats, setStats] = useState<AttendanceStats>({
    total_guests: 0,
    rsvp_hadir: 0,
    rsvp_tidak_hadir: 0,
    actual_attendance: 0,
    belum_checkin: 0,
  })
  const [loadingInit, setLoadingInit] = useState(true)

  // Scanner states
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([])
  const [selectedCameraId, setSelectedCameraId] = useState<string>('')
  const [isScanning, setIsScanning] = useState(false)
  const [cameraError, setCameraError] = useState<string>('')
  const [manualToken, setManualToken] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [scanResult, setScanResult] = useState<ScanOutcome | null>(null)
  const [recentScans, setRecentScans] = useState<ScanOutcome[]>([])

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const scanTimerRef = useRef<number | null>(null)
  const lastScannedRef = useRef<{ token: string; time: number }>({ token: '', time: 0 })
  const processingRef = useRef(false)

  useEffect(() => {
    const savedTheme = localStorage.getItem('admin_theme')
    if (savedTheme === 'white' || savedTheme === 'dark') {
      setTheme(savedTheme)
    }
  }, [])

  const handleThemeChange = (nextTheme: AdminTheme) => {
    setTheme(nextTheme)
    localStorage.setItem('admin_theme', nextTheme)
  }

  const fetchOverview = useCallback(async () => {
    if (!slug || !token) return
    try {
      const [invRes, guestRes] = await Promise.all([
        api.getUndanganBySlug(slug),
        api.clientGetGuests(slug, token),
      ])
      setUndangan(invRes.data?.data || null)
      if (guestRes.data?.stats) {
        setStats(guestRes.data.stats)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingInit(false)
    }
  }, [slug, token])

  useEffect(() => {
    if (token && slug) {
      fetchOverview()
    } else {
      setLoadingInit(false)
    }
  }, [slug, token, fetchOverview])

  const stopScanner = useCallback(() => {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current)
      scanTimerRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setIsScanning(false)
  }, [])

  useEffect(() => {
    return () => {
      stopScanner()
    }
  }, [stopScanner])

  const processQrToken = useCallback(async (qrToken: string) => {
    const cleaned = qrToken.trim()
    if (!cleaned || !token || !slug) return

    const now = Date.now()
    if (
      lastScannedRef.current.token === cleaned &&
      now - lastScannedRef.current.time < 3000
    ) {
      return
    }
    if (processingRef.current) return

    lastScannedRef.current = { token: cleaned, time: now }
    processingRef.current = true
    setSubmitting(true)

    const scannedAt = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })

    try {
      const res = await api.clientCheckIn(slug, cleaned, token)
      const data = res.data?.data
      if (res.data?.stats) {
        setStats(res.data.stats)
      }
      const couple = data?.undangan
        ? `${data.undangan.nama_panggilan_pria || ''} & ${data.undangan.nama_panggilan_wanita || ''} (${data.undangan.slug})`
        : slug

      const outcome: ScanOutcome = {
        status: 'success',
        message: res.data?.message || 'Check-in berhasil.',
        nama_tamu: data?.nama_tamu,
        checked_in_at: data?.checked_in_at,
        undangan_label: couple,
        scanned_at: scannedAt,
      }
      setScanResult(outcome)
      setRecentScans((prev) => [outcome, ...prev].slice(0, 10))
    } catch (err: any) {
      const status = err?.response?.status
      const payload = err?.response?.data
      const code = payload?.code

      const outcome: ScanOutcome =
        status === 409 || code === 'ALREADY_CHECKED_IN'
          ? {
              status: 'already',
              message: payload?.message || 'Tamu sudah melakukan check-in sebelumnya.',
              nama_tamu: payload?.data?.nama_tamu,
              checked_in_at: payload?.data?.checked_in_at,
              undangan_label: slug,
              scanned_at: scannedAt,
            }
          : {
              status: 'error',
              message: payload?.message || 'QR Code tidak ditemukan atau tidak valid.',
              undangan_label: slug,
              scanned_at: scannedAt,
            }

      setScanResult(outcome)
      setRecentScans((prev) => [outcome, ...prev].slice(0, 10))
    } finally {
      processingRef.current = false
      setSubmitting(false)
    }
  }, [slug, token])

  const startScanner = async (cameraIdOverride?: string) => {
    setCameraError('')
    stopScanner()

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Browser tidak mendukung akses kamera. Gunakan browser modern (Chrome/Edge) melalui HTTPS atau localhost.')
      return
    }

    try {
      const constraints: MediaStreamConstraints = cameraIdOverride
        ? { video: { deviceId: { exact: cameraIdOverride } } }
        : selectedCameraId
          ? { video: { deviceId: { exact: selectedCameraId } } }
          : { video: { facingMode: { ideal: 'environment' } } }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }

      // Enumerate available video devices (front / back cameras)
      try {
        const devices = await navigator.mediaDevices.enumerateDevices()
        const videoDevices = devices
          .filter((d) => d.kind === 'videoinput')
          .map((d, idx) => ({ id: d.deviceId, label: d.label || `Kamera ${idx + 1}` }))
        setCameras(videoDevices)
        if (!selectedCameraId && !cameraIdOverride && videoDevices.length > 0) {
          const back = videoDevices.find((c) => /back|rear|environment|belakang/i.test(c.label))
          setSelectedCameraId(back?.id || videoDevices[0].id)
        }
      } catch {
        // Ignore enumerateDevices errors
      }

      setIsScanning(true)

      scanTimerRef.current = window.setInterval(() => {
        const video = videoRef.current
        if (!video || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) return

        if (!canvasRef.current) {
          canvasRef.current = document.createElement('canvas')
        }
        const canvas = canvasRef.current
        if (canvas.width !== video.videoWidth) canvas.width = video.videoWidth
        if (canvas.height !== video.videoHeight) canvas.height = video.videoHeight

        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        if (!ctx) return

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth',
        })

        if (code?.data) {
          processQrToken(code.data)
        }
      }, 180)
    } catch (err: any) {
      console.error('Camera start failed:', err)
      setCameraError(
        err?.message ||
          'Kamera tidak dapat diakses. Pastikan izin kamera diberikan dan halaman dibuka melalui HTTPS atau localhost.'
      )
      stopScanner()
    }
  }

  const handleImageScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    try {
      const bitmap = await createImageBitmap(file)
      const canvas = document.createElement('canvas')
      canvas.width = bitmap.width
      canvas.height = bitmap.height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        setCameraError('Gagal memproses gambar QR Code.')
        return
      }
      ctx.drawImage(bitmap, 0, 0)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'attemptBoth',
      })

      if (code?.data) {
        await processQrToken(code.data)
      } else {
        setScanResult({
          status: 'error',
          message: 'Tidak ada QR Code yang terbaca pada gambar tersebut.',
          undangan_label: slug,
          scanned_at: new Date().toLocaleTimeString('id-ID'),
        })
      }
    } catch {
      setCameraError('Gagal membaca gambar QR Code.')
    }
  }

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!manualToken.trim()) return
    processQrToken(manualToken)
    setManualToken('')
  }

  const formatDateTime = (iso?: string | null) => {
    if (!iso) return '-'
    return new Date(iso).toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }

  const themeClass = theme === 'dark' ? 'admin-theme-dark' : 'admin-theme-white'
  const coupleTitle = undangan
    ? `${undangan.nama_panggilan_pria || 'Mempelai Pria'} & ${undangan.nama_panggilan_wanita || 'Mempelai Wanita'}`
    : slug

  if (!token) {
    return (
      <div className={`admin-root ${themeClass}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
        <div className="admin-card" style={{ maxWidth: '420px', width: '100%', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 8px', color: 'var(--admin-danger)' }}>Akses Ditolak</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', margin: 0 }}>
            Token manajemen tidak ditemukan. Gunakan link check-in dari dashboard undangan Anda.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={`admin-root ${themeClass}`}>
      <div className="admin-layout">
        {isSidebarOpen && <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)}></div>}

        {/* SIDEBAR */}
        <aside className={`admin-sidebar ${isSidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-header">
            <div className="sidebar-brand-icon">Y</div>
            <div>
              <h2 className="sidebar-brand-title">Youvitation</h2>
              <p className="sidebar-brand-sub">CHECK-IN PETUGAS</p>
            </div>
          </div>

          <div className="sidebar-section-label">KELOLA UNDANGAN</div>

          <nav className="sidebar-nav">
            <Link
              href={`/manage/${slug}?token=${encodeURIComponent(token)}`}
              className="nav-item"
            >
              <span className="nav-item-left">
                <BarChart3 size={17} />
                <span>Ringkasan</span>
              </span>
            </Link>

            <button className="nav-item active" type="button">
              <span className="nav-item-left">
                <QrCode size={17} />
                <span>Check-in Scanner</span>
              </span>
              <span className="nav-active-dot" />
            </button>
          </nav>

          <div className="sidebar-footer">
            <div className="theme-row">
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
                <span>Tema</span>
              </span>
              <select
                className="theme-select"
                value={theme}
                onChange={(e) => handleThemeChange(e.target.value as AdminTheme)}
                aria-label="Pilih tema scanner"
              >
                <option value="dark">Dark</option>
                <option value="white">White</option>
              </select>
            </div>

            {undangan && (
              <a
                href={`/themes/${undangan.tema || 'mahara-jawa'}/${slug}/Tamu%20Undangan`}
                target="_blank"
                rel="noreferrer"
                className="nav-item"
                style={{ color: 'var(--admin-text-muted)' }}
              >
                <span className="nav-item-left">
                  <Globe size={16} />
                  <span>Lihat Preview</span>
                </span>
              </a>
            )}

            <div className="sidebar-copyright">YOUVITATION • CHECK-IN</div>
          </div>
        </aside>

        {/* MAIN */}
        <main className="admin-main">
          <header className="admin-topbar">
            <div className="topbar-left">
              <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)} aria-label="Buka menu">
                <Menu size={18} />
              </button>
              <div className="breadcrumb">
                <Link href={`/manage/${slug}?token=${encodeURIComponent(token)}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                  Portal Client
                </Link>
                <span>/</span>
                <span className="breadcrumb-active">Check-in Scanner</span>
              </div>
            </div>

            <div className="topbar-profile">
              <div className="profile-avatar">
                {(undangan?.nama_panggilan_pria?.[0] || 'Y').toUpperCase()}
              </div>
              <div className="profile-meta">
                <span className="profile-name">{coupleTitle}</span>
                <span className="profile-email">/{slug}</span>
              </div>
            </div>
          </header>

          <div className="admin-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
              <div>
                <Link
                  href={`/manage/${slug}?token=${encodeURIComponent(token)}`}
                  className="btn btn-outline btn-sm"
                  style={{ marginBottom: '10px' }}
                >
                  <ArrowLeft size={15} /> Kembali ke Dashboard
                </Link>
                <h1 style={{ fontSize: '1.45rem', fontWeight: 700, margin: 0 }}>
                  Scanner Check-in Tamu
                </h1>
                <p style={{ fontSize: '0.85rem', color: 'var(--admin-text-muted)', margin: '4px 0 0' }}>
                  Undangan <strong style={{ color: 'var(--admin-text)' }}>{coupleTitle}</strong> • Pindai QR Code pada kartu akses tamu.
                </p>
              </div>
              <button className="btn btn-outline btn-sm" onClick={fetchOverview} disabled={loadingInit}>
                <RefreshCw size={14} /> Muat ulang statistik
              </button>
            </div>

            {/* LIVE ATTENDANCE KPI STRIP */}
            <div className="kpi-grid">
              <div className="kpi-card">
                <div>
                  <p className="kpi-title">Guest Quota</p>
                  <p className="kpi-desc">Total tamu terdaftar</p>
                </div>
                <div className="kpi-value">{stats.total_guests}</div>
                <div className="kpi-footer">
                  <span className="kpi-status-blue"><Users size={14} /> Terdaftar</span>
                </div>
              </div>

              <div className="kpi-card">
                <div>
                  <p className="kpi-title">RSVP Hadir</p>
                  <p className="kpi-desc">Rencana hadir sebelum acara</p>
                </div>
                <div className="kpi-value">{stats.rsvp_hadir}</div>
                <div className="kpi-footer">
                  <span>• Tidak hadir: {stats.rsvp_tidak_hadir}</span>
                </div>
              </div>

              <div className="kpi-card">
                <div>
                  <p className="kpi-title">Actual Attendance</p>
                  <p className="kpi-desc">Berhasil check-in via QR</p>
                </div>
                <div className="kpi-value accent">{stats.actual_attendance}</div>
                <div className="kpi-footer">
                  <span className="kpi-status-good"><CheckCircle2 size={14} /> Terverifikasi</span>
                </div>
              </div>

              <div className="kpi-card">
                <div>
                  <p className="kpi-title">Belum Check-in</p>
                  <p className="kpi-desc">Tamu terdaftar belum tiba</p>
                </div>
                <div className="kpi-value">{stats.belum_checkin}</div>
                <div className="kpi-footer">
                  <span className="kpi-status-blue"><Sparkles size={14} /> Menunggu</span>
                </div>
              </div>
            </div>

            {/* SCANNER + RESULT GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* CAMERA SCANNER CARD */}
              <div className="admin-card" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                  <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Camera size={18} /> Kamera Pemindai QR
                  </h2>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                      <ImageUp size={15} /> Scan Gambar
                      <input type="file" accept="image/*" onChange={handleImageScan} style={{ display: 'none' }} />
                    </label>
                    {!isScanning ? (
                      <button className="btn btn-primary btn-sm" onClick={() => startScanner()}>
                        <Camera size={15} /> Mulai Kamera
                      </button>
                    ) : (
                      <button className="btn btn-danger btn-sm" onClick={stopScanner}>
                        <CameraOff size={15} /> Hentikan Kamera
                      </button>
                    )}
                  </div>
                </div>

                {cameras.length > 1 && (
                  <div style={{ marginBottom: '12px' }}>
                    <label className="form-label">Pilih Kamera</label>
                    <select
                      className="form-select"
                      value={selectedCameraId}
                      onChange={(e) => {
                        setSelectedCameraId(e.target.value)
                        if (isScanning) {
                          startScanner(e.target.value)
                        }
                      }}
                    >
                      {cameras.map((cam) => (
                        <option key={cam.id} value={cam.id}>{cam.label}</option>
                      ))}
                    </select>
                  </div>
                )}

                {cameraError && (
                  <div className="alert alert-error">{cameraError}</div>
                )}

                <div
                  className="admin-subcard"
                  style={{
                    minHeight: '300px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    position: 'relative',
                  }}
                >
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    style={{
                      width: '100%',
                      maxWidth: '360px',
                      borderRadius: '12px',
                      display: isScanning ? 'block' : 'none',
                      objectFit: 'cover',
                    }}
                  />
                  {!isScanning && (
                    <div style={{ textAlign: 'center', padding: '20px', color: 'var(--admin-text-muted)' }}>
                      <QrCode size={48} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                      <p style={{ fontSize: '0.875rem', margin: 0 }}>
                        Tekan <strong>Mulai Kamera</strong> untuk memindai QR Code tamu (mendukung kamera belakang smartphone).
                      </p>
                    </div>
                  )}
                </div>

                {/* MANUAL FALLBACK */}
                <form onSubmit={handleManualSubmit} style={{ marginTop: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <input
                    className="form-input"
                    style={{ flex: 1, minWidth: '180px' }}
                    value={manualToken}
                    onChange={(e) => setManualToken(e.target.value)}
                    placeholder="Atau tempel token QR secara manual..."
                  />
                  <button type="submit" className="btn btn-outline" disabled={submitting}>
                    {submitting ? 'Memvalidasi...' : 'Validasi Token'}
                  </button>
                </form>
              </div>

              {/* LIVE VALIDATION RESULT CARD */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="admin-card" style={{ marginBottom: 0 }}>
                  <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 14px' }}>
                    Hasil Validasi Terakhir
                  </h2>

                  {!scanResult ? (
                    <div className="admin-subcard" style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--admin-text-muted)' }}>
                      <p style={{ fontSize: '0.875rem', margin: 0 }}>
                        Belum ada QR Code yang dipindai. Arahkan kamera ke QR Code tamu untuk mencatat kehadiran.
                      </p>
                    </div>
                  ) : (
                    <div
                      className="admin-subcard"
                      style={{
                        padding: '20px',
                        borderColor:
                          scanResult.status === 'success'
                            ? 'rgba(16, 185, 129, 0.45)'
                            : scanResult.status === 'already'
                              ? 'rgba(245, 158, 11, 0.45)'
                              : 'rgba(239, 68, 68, 0.45)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                        {scanResult.status === 'success' && (
                          <CheckCircle2 size={28} style={{ color: 'var(--admin-success)', flexShrink: 0 }} />
                        )}
                        {scanResult.status === 'already' && (
                          <AlertTriangle size={28} style={{ color: 'var(--admin-warning)', flexShrink: 0 }} />
                        )}
                        {scanResult.status === 'error' && (
                          <XCircle size={28} style={{ color: 'var(--admin-danger)', flexShrink: 0 }} />
                        )}

                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--admin-text)' }}>
                            {scanResult.status === 'success'
                              ? 'Check-in Berhasil'
                              : scanResult.status === 'already'
                                ? 'QR Code Sudah Digunakan'
                                : 'QR Code Tidak Valid'}
                          </div>
                          <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', margin: '4px 0 0' }}>
                            {scanResult.message}
                          </p>

                          {scanResult.nama_tamu && (
                            <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--admin-border)', display: 'grid', gap: '6px', fontSize: '0.85rem' }}>
                              <div>
                                <span style={{ color: 'var(--admin-text-muted)' }}>Nama Tamu: </span>
                                <strong style={{ color: 'var(--admin-text)' }}>{scanResult.nama_tamu}</strong>
                              </div>
                              {scanResult.undangan_label && (
                                <div>
                                  <span style={{ color: 'var(--admin-text-muted)' }}>Undangan: </span>
                                  <span>{scanResult.undangan_label}</span>
                                </div>
                              )}
                              {scanResult.checked_in_at && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <Clock size={14} style={{ color: 'var(--admin-text-muted)' }} />
                                  <span>Waktu Check-in: <strong>{formatDateTime(scanResult.checked_in_at)}</strong></span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* RECENT SCANS LOG */}
                <div className="admin-card" style={{ marginBottom: 0 }}>
                  <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 12px' }}>
                    Riwayat Scan Sesi Ini
                  </h2>
                  {recentScans.length === 0 ? (
                    <p style={{ fontSize: '0.85rem', color: 'var(--admin-text-muted)', margin: 0 }}>
                      Belum ada riwayat pemindaian.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '240px', overflowY: 'auto' }}>
                      {recentScans.map((item, idx) => (
                        <div
                          key={idx}
                          className="admin-subcard"
                          style={{ padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--admin-text)' }}>
                              {item.nama_tamu || 'Token Tidak Dikenal'}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-muted)' }}>
                              {item.message}
                            </div>
                          </div>
                          <span
                            className={`badge ${
                              item.status === 'success'
                                ? 'badge-success'
                                : item.status === 'already'
                                  ? 'badge-primary'
                                  : ''
                            }`}
                            style={
                              item.status === 'error'
                                ? { background: 'var(--admin-danger-soft)', color: 'var(--admin-danger)' }
                                : undefined
                            }
                          >
                            {item.scanned_at}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
