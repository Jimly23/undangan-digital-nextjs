'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  Plus, Settings, Trash2, Globe, Users, Image as ImageIcon, Heart, MapPin,
  Palette, Gift as GiftIcon, QrCode as QrCodeIcon, ArrowLeft, Music,
  BarChart3, Save, Moon, Sun, RefreshCw, Menu, CheckCircle2, Sparkles, Clock
} from 'lucide-react'
import '../../admin/admin.css'
import { api } from '../../../api/api'

type AdminTheme = 'dark' | 'white'
type ManageView = 'dashboard' | 'edit' | 'tamu'

export default function ManageDashboard() {
  const params = useParams()
  const searchParams = useSearchParams()
  const slug = params.slug as string
  const token = searchParams.get('token')

  const [theme, setTheme] = useState<AdminTheme>('dark')
  const [view, setView] = useState<ManageView>('dashboard')

  const [activeId, setActiveId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingSubmit, setLoadingSubmit] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [alertMsg, setAlertMsg] = useState<{ type: string; message: string } | null>(null)

  // Guest States
  const [guests, setGuests] = useState<any[]>([])
  const [attendanceStats, setAttendanceStats] = useState({
    total_guests: 0,
    rsvp_hadir: 0,
    rsvp_tidak_hadir: 0,
    actual_attendance: 0,
    belum_checkin: 0,
  })
  const [guestForm, setGuestForm] = useState({ nama_tamu: '' })
  const [editingGuestId, setEditingGuestId] = useState<number | null>(null)
  const [loadingGuests, setLoadingGuests] = useState(false)

  const initialForm = {
    slug: '', tema: 'mahara-jawa', rsvps_count: 0,
    foto_wanita: null as File | string | null, nama_lengkap_wanita: '', nama_panggilan_wanita: '', nama_ayah_wanita: '', nama_ibu_wanita: '', alamat_wanita: '', instagram_wanita: '', whatsapp_wanita: '',
    foto_pria: null as File | string | null, nama_lengkap_pria: '', nama_panggilan_pria: '', nama_ayah_pria: '', nama_ibu_pria: '', alamat_pria: '', instagram_pria: '', whatsapp_pria: '',
    alamat_akad: '', tanggal_akad: '', jam_mulai_akad: '', jam_selesai_akad: '',
    alamat_resepsi: '', tanggal_resepsi: '', jam_mulai_resepsi: '', jam_selesai_resepsi: '',
    link_google_maps: '', link_google_maps_resepsi: '',
    nomor_rekening_pria: '', nama_bank_pria: '', atas_nama_pria: '',
    nomor_rekening_wanita: '', nama_bank_wanita: '', atas_nama_wanita: '',
    qr_code: null as File | string | null,
    musik: null as File | string | null,
    galeri: [] as (File | string | null)[],
    love_stories: [] as { judul: string; cerita: string }[],
    dresscodes: [] as { warnaHex: string; title: string; deskripsi: string }[]
  }

  const [formData, setFormData] = useState<any>(initialForm)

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

  const loadData = async () => {
    setLoading(true)
    try {
      const [res, guestRes] = await Promise.all([
        api.getUndanganBySlug(slug),
        token ? api.clientGetGuests(slug, token) : Promise.resolve(null),
      ])
      const targetUndangan = res.data?.data
      setActiveId(targetUndangan.id)
      populateForm(targetUndangan)
      if (guestRes?.data) {
        setGuests(guestRes.data?.data || [])
        if (guestRes.data?.stats) {
          setAttendanceStats(guestRes.data.stats)
        }
      }
    } catch (err: any) {
      console.error(err)
      alert('Undangan tidak ditemukan.')
    }
    setLoading(false)
  }

  const populateForm = (d: any) => {
    const safeParseArray = (val: any) => {
      if (!val) return []
      if (Array.isArray(val)) return val
      if (typeof val === 'string') {
        try { return JSON.parse(val) } catch { return [] }
      }
      return []
    }

    setFormData({
      ...initialForm,
      ...d,
      galeri: safeParseArray(d.galeri),
      love_stories: safeParseArray(d.love_stories),
      dresscodes: safeParseArray(d.dresscodes)
    })
  }

  useEffect(() => {
    if (token && slug) {
      loadData()
    } else {
      setLoading(false)
    }
  }, [slug, token])

  // --- GUESTS HANDLERS ---
  const openGuests = () => {
    setView('tamu')
    setIsSidebarOpen(false)
    if (slug && token) loadGuests()
  }

  const loadGuests = async () => {
    setLoadingGuests(true)
    try {
      const res = await api.clientGetGuests(slug, token!)
      setGuests(res.data?.data || [])
      if (res.data?.stats) {
        setAttendanceStats(res.data.stats)
      }
    } catch (err) {
      console.error(err)
    }
    setLoadingGuests(false)
  }

  const handleGuestSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!guestForm.nama_tamu.trim() || !token) return

    try {
      if (editingGuestId) {
        await api.clientUpdateGuest(slug, editingGuestId, guestForm, token)
      } else {
        await api.clientCreateGuest(slug, guestForm, token)
      }
      setGuestForm({ nama_tamu: '' })
      setEditingGuestId(null)
      loadGuests()
    } catch {
      alert('Gagal menyimpan data tamu. Mungkin token tidak valid.')
    }
  }

  const handleEditGuest = (guest: any) => {
    setGuestForm({ nama_tamu: guest.nama_tamu })
    setEditingGuestId(guest.id)
  }

  const handleDeleteGuest = async (id: number) => {
    if (!confirm('Hapus tamu ini?') || !token) return
    try {
      await api.clientDeleteGuest(slug, id, token)
      loadGuests()
    } catch {
      alert('Gagal menghapus data tamu')
    }
  }

  const openEdit = () => {
    setAlertMsg(null)
    setView('edit')
    setIsSidebarOpen(false)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev: any) => ({ ...prev, [name]: value }))
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, fieldName: string, index?: number, arrayName?: string) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (arrayName && index !== undefined) {
      const newArray = [...(formData[arrayName] || [])]
      newArray[index] = file
      setFormData({ ...formData, [arrayName]: newArray })
    } else {
      setFormData({ ...formData, [fieldName]: file })
    }
  }

  const addGaleri = () => setFormData({ ...formData, galeri: [...(formData.galeri || []), null] })
  const removeGaleri = (index: number) => {
    const newArr = [...formData.galeri]; newArr.splice(index, 1); setFormData({ ...formData, galeri: newArr })
  }

  const addLoveStory = () => setFormData({ ...formData, love_stories: [...(formData.love_stories || []), { judul: '', cerita: '' }] })
  const removeLoveStory = (index: number) => {
    const newArr = [...formData.love_stories]; newArr.splice(index, 1); setFormData({ ...formData, love_stories: newArr })
  }
  const changeLoveStory = (index: number, e: any) => {
    const newArr = [...formData.love_stories]; newArr[index][e.target.name] = e.target.value; setFormData({ ...formData, love_stories: newArr })
  }

  const addDresscode = () => setFormData({ ...formData, dresscodes: [...(formData.dresscodes || []), { warnaHex: '#000000', title: '', deskripsi: '' }] })
  const removeDresscode = (index: number) => {
    const newArr = [...formData.dresscodes]; newArr.splice(index, 1); setFormData({ ...formData, dresscodes: newArr })
  }
  const changeDresscode = (index: number, e: any) => {
    const newArr = [...formData.dresscodes]; newArr[index][e.target.name] = e.target.value; setFormData({ ...formData, dresscodes: newArr })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token || !activeId) {
      alert('Token akses tidak valid')
      return
    }

    setLoadingSubmit(true)
    setAlertMsg(null)

    const fd = new FormData()
    fd.append('_method', 'PUT')

    Object.keys(formData).forEach(key => {
      if (formData[key] === null || formData[key] === undefined) return

      if (key === 'galeri') {
        formData.galeri.forEach((file: File | string) => {
          if (file instanceof File) {
            fd.append('galeri[]', file)
          } else if (typeof file === 'string') {
            fd.append('galeri_existing[]', file)
          }
        })
      } else if (key === 'love_stories') {
        formData.love_stories.forEach((ls: any, i: number) => {
          fd.append(`love_stories[${i}][judul]`, ls.judul || '')
          fd.append(`love_stories[${i}][cerita]`, ls.cerita || '')
        })
      } else if (key === 'dresscodes') {
        formData.dresscodes.forEach((dc: any, i: number) => {
          fd.append(`dresscodes[${i}][warnaHex]`, dc.warnaHex || '#000000')
          fd.append(`dresscodes[${i}][title]`, dc.title || '')
          fd.append(`dresscodes[${i}][deskripsi]`, dc.deskripsi || '')
        })
      } else if (key !== 'created_at' && key !== 'updated_at' && key !== 'id' && key !== 'rsvps_count') {
        if (formData[key] instanceof File) {
          fd.append(key, formData[key])
        } else {
          const fileFields = ['foto_wanita', 'foto_pria', 'qr_code', 'musik']
          if (!fileFields.includes(key)) {
            fd.append(key, formData[key] as string)
          }
        }
      }
    })

    try {
      await api.clientUpdateUndangan(activeId, fd, token)
      setAlertMsg({ type: 'success', message: 'Undangan berhasil diupdate!' })
      loadData()
      setTimeout(() => setView('dashboard'), 1500)
    } catch (err: any) {
      setAlertMsg({ type: 'error', message: err?.response?.data?.message || err.message })
    }

    setLoadingSubmit(false)
  }

  const getPreviewUrl = (fileOrStr: File | string | null) => {
    if (!fileOrStr) return null
    if (typeof fileOrStr === 'string') return fileOrStr
    return URL.createObjectURL(fileOrStr)
  }

  const themeClass = theme === 'dark' ? 'admin-theme-dark' : 'admin-theme-white'

  if (!token) {
    return (
      <div className={`admin-root ${themeClass}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
        <div className="admin-card" style={{ maxWidth: '420px', width: '100%', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 8px', color: 'var(--admin-danger)' }}>Akses Ditolak</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', margin: 0 }}>
            Token manajemen tidak ditemukan. Gunakan link lengkap yang diberikan oleh admin.
          </p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className={`admin-root ${themeClass}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--admin-text-muted)', fontSize: '0.9rem' }}>Memuat profil undangan...</p>
      </div>
    )
  }

  const coupleTitle = `${formData.nama_panggilan_pria || 'Mempelai Pria'} & ${formData.nama_panggilan_wanita || 'Mempelai Wanita'}`
  const previewHref = `/themes/${formData.tema || 'mahara-jawa'}/${formData.slug || slug}/Tamu%20Undangan`

  const breadcrumbLabel: Record<ManageView, string> = {
    dashboard: 'Ringkasan',
    edit: 'Edit Konten',
    tamu: 'Kelola Tamu',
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
              <p className="sidebar-brand-sub">CLIENT PORTAL</p>
            </div>
          </div>

          <div className="sidebar-section-label">KELOLA UNDANGAN</div>

          <nav className="sidebar-nav">
            <button
              className={`nav-item ${view === 'dashboard' ? 'active' : ''}`}
              onClick={() => { setView('dashboard'); setIsSidebarOpen(false) }}
            >
              <span className="nav-item-left">
                <BarChart3 size={17} />
                <span>Ringkasan</span>
              </span>
              {view === 'dashboard' && <span className="nav-active-dot" />}
            </button>

            <button
              className={`nav-item ${view === 'edit' ? 'active' : ''}`}
              onClick={openEdit}
            >
              <span className="nav-item-left">
                <Settings size={17} />
                <span>Edit Konten</span>
              </span>
              {view === 'edit' && <span className="nav-active-dot" />}
            </button>

            <button
              className={`nav-item ${view === 'tamu' ? 'active' : ''}`}
              onClick={openGuests}
            >
              <span className="nav-item-left">
                <Users size={17} />
                <span>Kelola Tamu</span>
              </span>
              {view === 'tamu' && <span className="nav-active-dot" />}
            </button>

            <Link
              href={`/manage/${slug}/check-in?token=${encodeURIComponent(token)}`}
              className="nav-item"
              onClick={() => setIsSidebarOpen(false)}
            >
              <span className="nav-item-left">
                <QrCodeIcon size={17} />
                <span>Check-in Scanner</span>
              </span>
            </Link>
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
                aria-label="Pilih tema portal client"
              >
                <option value="dark">Dark</option>
                <option value="white">White</option>
              </select>
            </div>

            <a
              href={previewHref}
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

            <div className="sidebar-copyright">YOUVITATION • CLIENT PORTAL</div>
          </div>
        </aside>

        {/* MAIN AREA */}
        <main className="admin-main">
          {/* TOPBAR */}
          <header className="admin-topbar">
            <div className="topbar-left">
              <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)} aria-label="Buka menu">
                <Menu size={18} />
              </button>
              <div className="breadcrumb">
                <span>Portal Client</span>
                <span>/</span>
                <span className="breadcrumb-active">{breadcrumbLabel[view]}</span>
              </div>
            </div>

            <div className="topbar-profile">
              <div className="profile-avatar">
                {(formData.nama_panggilan_pria?.[0] || 'U').toUpperCase()}
              </div>
              <div className="profile-meta">
                <span className="profile-name">{coupleTitle}</span>
                <span className="profile-email">/{formData.slug || slug}</span>
              </div>
            </div>
          </header>

          {/* CONTENT */}
          <div className="admin-content">
            {/* DASHBOARD VIEW */}
            {view === 'dashboard' && (
              <div>
                <div className="admin-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '18px' }}>
                    <div>
                      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, color: 'var(--admin-text)' }}>
                        {coupleTitle}
                      </h1>
                      <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', margin: '6px 0 0' }}>
                        Kelola detail undangan digital, foto galeri, jadwal acara, dan daftar tamu undangan Anda.
                      </p>
                    </div>
                    <button className="btn btn-outline btn-sm" onClick={loadData}>
                      <RefreshCw size={14} />
                      <span>Muat ulang</span>
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <a href={previewHref} target="_blank" rel="noreferrer" className="btn btn-outline">
                      <Globe size={16} /> Lihat Web Preview
                    </a>
                    <button className="btn btn-primary" onClick={openEdit}>
                      <Settings size={16} /> Edit Konten Umum
                    </button>
                    <button className="btn btn-outline" onClick={openGuests}>
                      <Users size={16} /> Kelola Tamu
                    </button>
                    <Link href={`/manage/${slug}/check-in?token=${encodeURIComponent(token)}`} className="btn btn-success-outline">
                      <QrCodeIcon size={16} /> Scanner Check-in
                    </Link>
                  </div>
                </div>

                {/* 4 KPI CARDS */}
                <div className="kpi-grid">
                  <div className="kpi-card">
                    <div>
                      <p className="kpi-title">Total Guest / Quota</p>
                      <p className="kpi-desc">Jumlah tamu terdaftar pada undangan Anda.</p>
                    </div>
                    <div className="kpi-value">{attendanceStats.total_guests}</div>
                    <div className="kpi-footer">
                      <span className="kpi-status-blue">
                        <Users size={14} /> Terdaftar
                      </span>
                      <span>• Tema: {formData.tema || '-'}</span>
                    </div>
                  </div>

                  <div className="kpi-card">
                    <div>
                      <p className="kpi-title">RSVP (Konfirmasi Hadir)</p>
                      <p className="kpi-desc">Rencana kehadiran tamu sebelum acara berlangsung.</p>
                    </div>
                    <div className="kpi-value">{attendanceStats.rsvp_hadir}</div>
                    <div className="kpi-footer">
                      <span>• Tidak hadir: {attendanceStats.rsvp_tidak_hadir}</span>
                    </div>
                  </div>

                  <div className="kpi-card">
                    <div>
                      <p className="kpi-title">Actual Attendance</p>
                      <p className="kpi-desc">Tamu yang berhasil melakukan check-in QR.</p>
                    </div>
                    <div className="kpi-value accent">{attendanceStats.actual_attendance}</div>
                    <div className="kpi-footer">
                      <span className="kpi-status-good">
                        <CheckCircle2 size={14} /> Hadir Aktual
                      </span>
                      <span>• Terverifikasi QR</span>
                    </div>
                  </div>

                  <div className="kpi-card">
                    <div>
                      <p className="kpi-title">Belum Check-in</p>
                      <p className="kpi-desc">Tamu terdaftar yang belum memindai QR Code.</p>
                    </div>
                    <div className="kpi-value">{attendanceStats.belum_checkin}</div>
                    <div className="kpi-footer">
                      <span className="kpi-status-blue">
                        <Sparkles size={14} /> Menunggu
                      </span>
                      <span>• /{formData.slug || slug}</span>
                    </div>
                  </div>
                </div>

                {/* DAFTAR KEHADIRAN TAMU */}
                <div className="admin-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>Status Kehadiran Tamu</h2>
                      <p style={{ fontSize: '0.8rem', color: 'var(--admin-text-muted)', margin: '2px 0 0' }}>
                        Perbandingan status RSVP dengan actual check-in melalui QR Code.
                      </p>
                    </div>
                    <button className="btn btn-outline btn-sm" onClick={openGuests}>
                      Kelola Daftar Tamu
                    </button>
                  </div>

                  <div className="admin-table-wrapper">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>No</th>
                          <th>Nama Tamu</th>
                          <th>Status RSVP</th>
                          <th>Status Check-in</th>
                          <th>Waktu Check-in</th>
                        </tr>
                      </thead>
                      <tbody>
                        {guests.map((g, i) => (
                          <tr key={g.id}>
                            <td>{i + 1}</td>
                            <td style={{ fontWeight: 600 }}>{g.nama_tamu}</td>
                            <td>
                              {g.rsvp_status === 'hadir' ? (
                                <span className="badge badge-primary">Akan Hadir</span>
                              ) : g.rsvp_status === 'tidak_hadir' ? (
                                <span className="badge" style={{ background: 'var(--admin-danger-soft)', color: 'var(--admin-danger)' }}>Tidak Hadir</span>
                              ) : (
                                <span style={{ color: 'var(--admin-text-muted)', fontSize: '0.8rem' }}>Belum RSVP</span>
                              )}
                            </td>
                            <td>
                              {g.is_checked_in ? (
                                <span className="badge badge-success">Sudah Check-in</span>
                              ) : (
                                <span className="badge" style={{ background: 'var(--admin-surface-2)', color: 'var(--admin-text-muted)' }}>Belum Check-in</span>
                              )}
                            </td>
                            <td style={{ fontSize: '0.82rem', color: 'var(--admin-text-muted)' }}>
                              {g.checked_in_at
                                ? new Date(g.checked_in_at).toLocaleString('id-ID', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })
                                : '-'}
                            </td>
                          </tr>
                        ))}
                        {guests.length === 0 && (
                          <tr>
                            <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: 'var(--admin-text-muted)' }}>
                              Belum ada tamu terdaftar.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAMU VIEW */}
            {view === 'tamu' && (
              <div>
                <div style={{ marginBottom: '20px' }}>
                  <button
                    className="btn btn-outline btn-sm"
                    style={{ marginBottom: '12px' }}
                    onClick={() => setView('dashboard')}
                  >
                    <ArrowLeft size={15} /> Kembali ke Ringkasan
                  </button>
                  <h1 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0 }}>Daftar Tamu Undangan</h1>
                  <p style={{ fontSize: '0.85rem', color: 'var(--admin-text-muted)', margin: '4px 0 0' }}>
                    Tambahkan nama tamu untuk membuat link undangan personal dan kirim langsung via WhatsApp.
                  </p>
                </div>

                <div className="admin-card">
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 14px' }}>
                    {editingGuestId ? 'Edit Tamu' : 'Tambah Tamu'}
                  </h3>
                  <form onSubmit={handleGuestSubmit} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <input
                      className="form-input"
                      style={{ flex: 1, minWidth: '220px' }}
                      value={guestForm.nama_tamu}
                      onChange={e => setGuestForm({ nama_tamu: e.target.value })}
                      placeholder="Nama Lengkap Tamu"
                      required
                    />
                    <button type="submit" className="btn btn-primary">{editingGuestId ? 'Update' : 'Tambah'}</button>
                    {editingGuestId && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => { setEditingGuestId(null); setGuestForm({ nama_tamu: '' }) }}
                      >
                        Batal
                      </button>
                    )}
                  </form>
                </div>

                <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
                  {loadingGuests ? (
                    <p style={{ padding: '24px', color: 'var(--admin-text-muted)', margin: 0 }}>Memuat tamu...</p>
                  ) : (
                    <div className="admin-table-wrapper" style={{ border: 'none' }}>
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>No</th>
                            <th>Nama Tamu</th>
                            <th>Status RSVP</th>
                            <th>Status Check-in</th>
                            <th>Kirim</th>
                            <th>Edit / Hapus</th>
                          </tr>
                        </thead>
                        <tbody>
                          {guests.map((g, i) => (
                            <tr key={g.id}>
                              <td>{i + 1}</td>
                              <td style={{ fontWeight: 600 }}>{g.nama_tamu}</td>
                              <td>
                                {g.rsvp_status === 'hadir' ? (
                                  <span className="badge badge-primary">Akan Hadir</span>
                                ) : g.rsvp_status === 'tidak_hadir' ? (
                                  <span className="badge" style={{ background: 'var(--admin-danger-soft)', color: 'var(--admin-danger)' }}>Tidak Hadir</span>
                                ) : (
                                  <span style={{ color: 'var(--admin-text-muted)', fontSize: '0.8rem' }}>Belum RSVP</span>
                                )}
                              </td>
                              <td>
                                {g.is_checked_in ? (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                    <span className="badge badge-success" style={{ width: 'fit-content' }}>Sudah Check-in</span>
                                    {g.checked_in_at && (
                                      <span style={{ fontSize: '0.72rem', color: 'var(--admin-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Clock size={11} />
                                        {new Date(g.checked_in_at).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <span className="badge" style={{ background: 'var(--admin-surface-2)', color: 'var(--admin-text-muted)' }}>Belum Check-in</span>
                                )}
                              </td>
                              <td>
                                {(() => {
                                  const tema = formData.tema || 'mahara-jawa'
                                  const constructedUrl = `${window.location.origin}/themes/${tema}/${slug}/${encodeURIComponent(g.nama_tamu)}`
                                  return (
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                      <button
                                        className="btn btn-sm btn-success-outline"
                                        onClick={() => {
                                          const namaPria = formData.nama_panggilan_pria || 'Mempelai Pria'
                                          const message = `Assalamu'alaikum Wr. Wb.\n\nBismillahirrahmanirrahim.\nTanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i, teman sekaligus sahabat, untuk menghadiri acara kami:\n\n${namaPria}${formData.nama_panggilan_wanita ? ` & ${formData.nama_panggilan_wanita}` : ''}\n\nBerikut klik link untuk informasi lengkap mengenai acara kami:\n${constructedUrl}\n\nMerupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa terbaik.\n\nWassalamu'alaikum Wr. Wb.\n\nTerima kasih.`
                                          const waLink = `https://wa.me/?text=${encodeURIComponent(message)}`
                                          window.open(waLink, '_blank')
                                        }}
                                      >
                                        WhatsApp
                                      </button>
                                      <a
                                        href={constructedUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="btn btn-sm btn-outline"
                                        title="Buka link undangan"
                                      >
                                        <Globe size={14} />
                                      </a>
                                    </div>
                                  )
                                })()}
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: '6px' }}>
                                  <button className="btn btn-sm btn-outline" onClick={() => handleEditGuest(g)}>Edit</button>
                                  <button className="btn btn-sm btn-danger" onClick={() => handleDeleteGuest(g.id)}><Trash2 size={14} /></button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {guests.length === 0 && (
                            <tr><td colSpan={6} style={{ textAlign: 'center', padding: '24px', color: 'var(--admin-text-muted)' }}>Belum ada tamu undangan yang ditambahkan.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* EDIT VIEW */}
            {view === 'edit' && (
              <div className="w-full">
                <div style={{ marginBottom: '20px' }}>
                  <button
                    className="btn btn-outline btn-sm"
                    style={{ marginBottom: '12px' }}
                    onClick={() => { setView('dashboard'); loadData() }}
                  >
                    <ArrowLeft size={15} /> Kembali ke Ringkasan
                  </button>
                  <h1 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0 }}>Edit Detail Undangan</h1>
                </div>

                {alertMsg && <div className={`alert alert-${alertMsg.type}`}>{alertMsg.message}</div>}

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* === TEMA === */}
                  <div className="admin-card">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Settings size={18} /> Informasi Dasar</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="form-label">Slug URL</label>
                        <input className="form-input" value={formData.slug || slug} disabled />
                      </div>
                      <div>
                        <label className="form-label">Tema</label>
                        <select className="form-select" name="tema" value={formData.tema} onChange={handleChange}>
                          <option value="mahara-jawa">Mahara Jawa</option>
                          <option value="mahara-japan-v2">Mahara Japan</option>
                          <option value="mahara-chinese">Mahara Chinese</option>
                          <option value="mahara-korea">Mahara Korea</option>
                          <option value="mahara-bali">Mahara Bali</option>
                          <option value="forest">Forest</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* === MEMPELAI WANITA === */}
                  <div className="admin-card">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Users size={18} /> Mempelai Wanita</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <label className="form-label">Foto Mempelai Wanita</label>
                        <div className="flex gap-4 items-center">
                          <input type="file" accept="image/*" className="form-input flex-1" onChange={(e) => handleFileUpload(e, 'foto_wanita')} />
                          {getPreviewUrl(formData.foto_wanita) && <img src={getPreviewUrl(formData.foto_wanita)!} className="w-12 h-12 object-cover rounded-full" alt="Foto Wanita" />}
                        </div>
                      </div>
                      <div><label className="form-label">Nama Panjang / Lengkap</label><input className="form-input" name="nama_lengkap_wanita" value={formData.nama_lengkap_wanita} onChange={handleChange} /></div>
                      <div><label className="form-label">Nama Panggilan</label><input className="form-input" name="nama_panggilan_wanita" value={formData.nama_panggilan_wanita} onChange={handleChange} /></div>
                      <div><label className="form-label">Nama Ayah</label><input className="form-input" name="nama_ayah_wanita" value={formData.nama_ayah_wanita} onChange={handleChange} /></div>
                      <div><label className="form-label">Nama Ibu</label><input className="form-input" name="nama_ibu_wanita" value={formData.nama_ibu_wanita} onChange={handleChange} /></div>
                      <div><label className="form-label">Instagram</label><input className="form-input" name="instagram_wanita" value={formData.instagram_wanita} onChange={handleChange} /></div>
                      <div><label className="form-label">No. Whatsapp</label><input className="form-input" name="whatsapp_wanita" value={formData.whatsapp_wanita} onChange={handleChange} /></div>
                      <div className="md:col-span-2"><label className="form-label">Alamat</label><textarea className="form-textarea" name="alamat_wanita" value={formData.alamat_wanita} onChange={handleChange} rows={2}></textarea></div>
                    </div>
                  </div>

                  {/* === MEMPELAI PRIA === */}
                  <div className="admin-card">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Users size={18} /> Mempelai Pria</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <label className="form-label">Foto Mempelai Pria</label>
                        <div className="flex gap-4 items-center">
                          <input type="file" accept="image/*" className="form-input flex-1" onChange={(e) => handleFileUpload(e, 'foto_pria')} />
                          {getPreviewUrl(formData.foto_pria) && <img src={getPreviewUrl(formData.foto_pria)!} className="w-12 h-12 object-cover rounded-full" alt="Foto Pria" />}
                        </div>
                      </div>
                      <div><label className="form-label">Nama Panjang / Lengkap</label><input className="form-input" name="nama_lengkap_pria" value={formData.nama_lengkap_pria} onChange={handleChange} /></div>
                      <div><label className="form-label">Nama Panggilan</label><input className="form-input" name="nama_panggilan_pria" value={formData.nama_panggilan_pria} onChange={handleChange} /></div>
                      <div><label className="form-label">Nama Ayah</label><input className="form-input" name="nama_ayah_pria" value={formData.nama_ayah_pria} onChange={handleChange} /></div>
                      <div><label className="form-label">Nama Ibu</label><input className="form-input" name="nama_ibu_pria" value={formData.nama_ibu_pria} onChange={handleChange} /></div>
                      <div><label className="form-label">Instagram</label><input className="form-input" name="instagram_pria" value={formData.instagram_pria} onChange={handleChange} /></div>
                      <div><label className="form-label">No. Whatsapp</label><input className="form-input" name="whatsapp_pria" value={formData.whatsapp_pria} onChange={handleChange} /></div>
                      <div className="md:col-span-2"><label className="form-label">Alamat</label><textarea className="form-textarea" name="alamat_pria" value={formData.alamat_pria} onChange={handleChange} rows={2}></textarea></div>
                    </div>
                  </div>

                  {/* === GALERI === */}
                  <div className="admin-card">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><ImageIcon size={18} /> Galeri Foto</h3>
                    <div className="space-y-3">
                      {(formData.galeri || []).map((fileOrStr: File | string | null, index: number) => (
                        <div key={index} className="admin-subcard flex gap-4 items-center">
                          <input type="file" accept="image/*" className="form-input flex-1" onChange={(e) => handleFileUpload(e, '', index, 'galeri')} />
                          {getPreviewUrl(fileOrStr) && <img src={getPreviewUrl(fileOrStr)!} alt="Galeri" className="w-12 h-12 object-cover rounded" />}
                          <button type="button" className="btn btn-sm btn-danger" onClick={() => removeGaleri(index)}><Trash2 size={15} /></button>
                        </div>
                      ))}
                      <button type="button" className="btn btn-outline w-full justify-center" onClick={addGaleri}><Plus size={16} /> Tambah Foto Galeri</button>
                    </div>
                  </div>

                  {/* === LOVE STORY === */}
                  <div className="admin-card">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Heart size={18} /> Kisah Cinta (Love Story)</h3>
                    <div className="space-y-3">
                      {(formData.love_stories || []).map((ls: any, index: number) => (
                        <div key={index} className="admin-subcard flex gap-4 items-start">
                          <div className="flex-1 space-y-2">
                            <input className="form-input font-semibold" name="judul" value={ls.judul || ''} onChange={(e) => changeLoveStory(index, e)} placeholder="Contoh: Agustus 2019 - Awal Bertemu" />
                            <textarea className="form-textarea" name="cerita" value={ls.cerita || ''} onChange={(e) => changeLoveStory(index, e)} rows={3} placeholder="Tulis cerita di sini..."></textarea>
                          </div>
                          <button type="button" className="btn btn-sm btn-danger" onClick={() => removeLoveStory(index)}><Trash2 size={15} /></button>
                        </div>
                      ))}
                      <button type="button" className="btn btn-outline w-full justify-center" onClick={addLoveStory}><Plus size={16} /> Tambah Love Story</button>
                    </div>
                  </div>

                  {/* === WAKTU & TEMPAT === */}
                  <div className="admin-card">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><MapPin size={18} /> Waktu & Tempat</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h4 className="font-bold pb-2" style={{ borderBottom: '1px solid var(--admin-border)' }}>Akad Nikah</h4>
                        <div><label className="form-label">Tanggal Akad</label><input type="date" className="form-input" name="tanggal_akad" value={formData.tanggal_akad ? formData.tanggal_akad.split('T')[0] : ''} onChange={handleChange} /></div>
                        <div className="flex gap-2">
                          <div className="w-1/2"><label className="form-label">Jam Mulai</label><input type="time" className="form-input" name="jam_mulai_akad" value={formData.jam_mulai_akad} onChange={handleChange} /></div>
                          <div className="w-1/2"><label className="form-label">Jam Selesai</label><input type="time" className="form-input" name="jam_selesai_akad" value={formData.jam_selesai_akad} onChange={handleChange} /></div>
                        </div>
                        <div><label className="form-label">Alamat Tempat Akad</label><textarea className="form-textarea" name="alamat_akad" value={formData.alamat_akad} onChange={handleChange} rows={2}></textarea></div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="font-bold pb-2" style={{ borderBottom: '1px solid var(--admin-border)' }}>Resepsi Nikah</h4>
                        <div><label className="form-label">Tanggal Resepsi</label><input type="date" className="form-input" name="tanggal_resepsi" value={formData.tanggal_resepsi ? formData.tanggal_resepsi.split('T')[0] : ''} onChange={handleChange} /></div>
                        <div className="flex gap-2">
                          <div className="w-1/2"><label className="form-label">Jam Mulai</label><input type="time" className="form-input" name="jam_mulai_resepsi" value={formData.jam_mulai_resepsi} onChange={handleChange} /></div>
                          <div className="w-1/2"><label className="form-label">Jam Selesai</label><input type="time" className="form-input" name="jam_selesai_resepsi" value={formData.jam_selesai_resepsi} onChange={handleChange} /></div>
                        </div>
                        <div><label className="form-label">Alamat Tempat Resepsi</label><textarea className="form-textarea" name="alamat_resepsi" value={formData.alamat_resepsi} onChange={handleChange} rows={2}></textarea></div>
                      </div>
                    </div>

                    <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="form-label">Link Google Maps (Akad)</label>
                        <input className="form-input" name="link_google_maps" value={formData.link_google_maps} onChange={handleChange} placeholder="https://maps.google.com/..." />
                      </div>
                      <div>
                        <label className="form-label">Link Google Maps (Resepsi)</label>
                        <input className="form-input" name="link_google_maps_resepsi" value={formData.link_google_maps_resepsi} onChange={handleChange} placeholder="https://maps.google.com/..." />
                      </div>
                    </div>
                  </div>

                  {/* === DRESSCODE === */}
                  <div className="admin-card">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Palette size={18} /> Dresscode</h3>
                    <div className="space-y-3">
                      {(formData.dresscodes || []).map((dc: any, index: number) => (
                        <div key={index} className="admin-subcard flex gap-3 items-center flex-wrap">
                          <input type="color" className="w-10 h-10 cursor-pointer rounded" name="warnaHex" value={dc.warnaHex || '#000000'} onChange={(e) => changeDresscode(index, e)} />
                          <input className="form-input flex-1" name="title" value={dc.title || ''} onChange={(e) => changeDresscode(index, e)} placeholder="Contoh: Putih" />
                          <input className="form-input flex-1" name="deskripsi" value={dc.deskripsi || ''} onChange={(e) => changeDresscode(index, e)} placeholder="Deskripsi/Info" />
                          <button type="button" className="btn btn-sm btn-danger" onClick={() => removeDresscode(index)}><Trash2 size={15} /></button>
                        </div>
                      ))}
                      <button type="button" className="btn btn-outline w-full justify-center" onClick={addDresscode}><Plus size={16} /> Tambah Dresscode</button>
                    </div>
                  </div>

                  {/* === GIFT === */}
                  <div className="admin-card">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><GiftIcon size={18} /> Wedding Gift</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h4 className="font-bold pb-2" style={{ borderBottom: '1px solid var(--admin-border)' }}>Rekening Pria</h4>
                        <div><label className="form-label">Nama Bank</label><input className="form-input" name="nama_bank_pria" value={formData.nama_bank_pria} onChange={handleChange} /></div>
                        <div><label className="form-label">Nomor Rekening</label><input className="form-input" name="nomor_rekening_pria" value={formData.nomor_rekening_pria} onChange={handleChange} /></div>
                        <div><label className="form-label">Atas Nama</label><input className="form-input" name="atas_nama_pria" value={formData.atas_nama_pria} onChange={handleChange} /></div>
                      </div>
                      <div className="space-y-4">
                        <h4 className="font-bold pb-2" style={{ borderBottom: '1px solid var(--admin-border)' }}>Rekening Wanita</h4>
                        <div><label className="form-label">Nama Bank</label><input className="form-input" name="nama_bank_wanita" value={formData.nama_bank_wanita} onChange={handleChange} /></div>
                        <div><label className="form-label">Nomor Rekening</label><input className="form-input" name="nomor_rekening_wanita" value={formData.nomor_rekening_wanita} onChange={handleChange} /></div>
                        <div><label className="form-label">Atas Nama</label><input className="form-input" name="atas_nama_wanita" value={formData.atas_nama_wanita} onChange={handleChange} /></div>
                      </div>
                    </div>
                  </div>

                  {/* === MUSIK & QR === */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="admin-card">
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Music size={18} /> Musik (Audio .mp3)</h3>
                      <input type="file" accept="audio/mp3,audio/*" className="form-input mb-2" onChange={(e) => handleFileUpload(e, 'musik')} />
                      {formData.musik && (
                        <div className="alert alert-success" style={{ marginTop: '8px', marginBottom: 0 }}>
                          Tersimpan: {formData.musik instanceof File ? formData.musik.name : 'Audio URL tersemat'}
                        </div>
                      )}
                    </div>

                    <div className="admin-card">
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><QrCodeIcon size={18} /> QR Code Kehadiran</h3>
                      <input type="file" accept="image/*" className="form-input mb-2" onChange={(e) => handleFileUpload(e, 'qr_code')} />
                      {getPreviewUrl(formData.qr_code) && (
                        <img src={getPreviewUrl(formData.qr_code)!} alt="QR Code" className="mt-2 w-24 h-24 object-contain rounded" />
                      )}
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="sticky bottom-4 z-50 flex justify-end pb-6">
                    <button type="submit" className="btn btn-primary px-8 py-3 rounded-full shadow-lg" disabled={loadingSubmit}>
                      <Save size={18} />
                      {loadingSubmit ? 'Menyimpan...' : 'Simpan Undangan'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
