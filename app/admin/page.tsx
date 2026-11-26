'use client'

import { useEffect, useState } from 'react'
import {
  Plus, Settings, Trash2, Globe, Users, Image as ImageIcon, Heart, MapPin,
  Palette, Gift as GiftIcon, QrCode as QrCodeIcon, ArrowLeft, Music,
  BarChart3, Save, LogOut, Moon, Sun, RefreshCw, Menu, CheckCircle2, Sparkles, Mail
} from 'lucide-react'
import './admin.css'
import { api } from '../../api/api'

type AdminTheme = 'dark' | 'white'
type AdminView = 'dashboard' | 'daftar' | 'buat' | 'edit' | 'tamu'

export default function AdminPage() {
  const [theme, setTheme] = useState<AdminTheme>('dark')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [authChecking, setAuthChecking] = useState(true)
  const [adminUser, setAdminUser] = useState<{ name: string; email: string } | null>(null)
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [loginError, setLoginError] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)

  const [view, setView] = useState<AdminView>('dashboard')
  const [activeId, setActiveId] = useState<number | null>(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [themeFilter, setThemeFilter] = useState<string>('semua')

  const [list, setList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingSubmit, setLoadingSubmit] = useState(false)
  const [alertMsg, setAlertMsg] = useState<{ type: string; message: string } | null>(null)

  // Guest States
  const [guests, setGuests] = useState<any[]>([])
  const [activeSlug, setActiveSlug] = useState<string>('')
  const [guestForm, setGuestForm] = useState({ nama_tamu: '' })
  const [editingGuestId, setEditingGuestId] = useState<number | null>(null)
  const [loadingGuests, setLoadingGuests] = useState(false)

  const initialForm = {
    slug: '', tema: 'mahara-jawa',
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

    sessionStorage.removeItem('admin_auth')
    const token = sessionStorage.getItem('admin_token')
    if (!token) {
      setAuthChecking(false)
      return
    }

    api.adminMe(token)
      .then((res) => {
        setAdminUser(res.data?.admin || null)
        setIsAuthenticated(true)
      })
      .catch(() => {
        sessionStorage.removeItem('admin_token')
        setIsAuthenticated(false)
      })
      .finally(() => {
        setAuthChecking(false)
      })
  }, [])

  const handleThemeChange = (nextTheme: AdminTheme) => {
    setTheme(nextTheme)
    localStorage.setItem('admin_theme', nextTheme)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginLoading(true)
    setLoginError('')

    try {
      const res = await api.adminLogin(loginForm)
      const token = res.data?.token
      if (token) {
        sessionStorage.setItem('admin_token', token)
        setAdminUser(res.data?.admin || null)
        setIsAuthenticated(true)
      } else {
        setLoginError('Token autentikasi tidak ditemukan dari server.')
      }
    } catch (err: any) {
      setLoginError(err?.response?.data?.message || 'Email atau password salah!')
    } finally {
      setLoginLoading(false)
    }
  }

  const handleLogout = async () => {
    const token = sessionStorage.getItem('admin_token')
    if (token) {
      try {
        await api.adminLogout(token)
      } catch {
        // Ignore network errors on logout; still clear local session
      }
    }
    sessionStorage.removeItem('admin_token')
    setAdminUser(null)
    setIsAuthenticated(false)
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await api.getUndangan()
      setList(res.data?.data || res.data || [])
    } catch (err: any) {
      console.error(err)
    }
    setLoading(false)
  }

  useEffect(() => {
    if (isAuthenticated && (view === 'dashboard' || view === 'daftar')) {
      loadData()
    }
  }, [view, isAuthenticated])

  const themeClass = theme === 'dark' ? 'admin-theme-dark' : 'admin-theme-white'

  if (authChecking) {
    return (
      <div className={`admin-root ${themeClass}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--admin-text-muted)', fontSize: '0.9rem' }}>Memverifikasi sesi admin...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className={`admin-root ${themeClass}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
        <div className="admin-card" style={{ width: '100%', maxWidth: '420px', padding: '32px', marginBottom: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="sidebar-brand-icon">Y</div>
              <div>
                <h1 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--admin-text)' }}>Youvitation</h1>
                <p style={{ fontSize: '0.75rem', margin: '2px 0 0', color: 'var(--admin-text-muted)' }}>Admin Panel</p>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => handleThemeChange(theme === 'dark' ? 'white' : 'dark')}
              title="Ganti tema"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              <span>{theme === 'dark' ? 'White' : 'Dark'}</span>
            </button>
          </div>

          <form onSubmit={handleLogin}>
            {loginError && (
              <div className="alert alert-error">{loginError}</div>
            )}
            <div style={{ marginBottom: '16px' }}>
              <label className="form-label">Email</label>
              <input
                type="email"
                required
                className="form-input"
                placeholder="admin@youvitation.net"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
              />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label className="form-label">Password</label>
              <input
                type="password"
                required
                className="form-input"
                placeholder="Masukkan password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              />
            </div>
            <button
              type="submit"
              disabled={loginLoading}
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px' }}
            >
              {loginLoading ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  // --- GUESTS HANDLERS ---
  const openGuests = (slug: string) => {
    setActiveSlug(slug)
    setView('tamu')
    loadGuests(slug)
  }

  const loadGuests = async (slug: string) => {
    setLoadingGuests(true)
    try {
      const res = await api.getGuests(slug)
      setGuests(res.data?.data || [])
    } catch (err) {
      console.error(err)
    }
    setLoadingGuests(false)
  }

  const handleGuestSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!guestForm.nama_tamu.trim()) return

    try {
      if (editingGuestId) {
        await api.updateGuest(activeSlug, editingGuestId, guestForm)
      } else {
        await api.createGuest(activeSlug, guestForm)
      }
      setGuestForm({ nama_tamu: '' })
      setEditingGuestId(null)
      loadGuests(activeSlug)
    } catch {
      alert('Gagal menyimpan data tamu')
    }
  }

  const handleEditGuest = (guest: any) => {
    setGuestForm({ nama_tamu: guest.nama_tamu })
    setEditingGuestId(guest.id)
  }

  const handleDeleteGuest = async (id: number) => {
    if (!confirm('Hapus tamu ini?')) return
    try {
      await api.deleteGuest(activeSlug, id)
      loadGuests(activeSlug)
    } catch {
      alert('Gagal menghapus data tamu')
    }
  }

  const handleSendToClient = (undangan: any) => {
    const previewUrl = `${window.location.origin}/themes/${undangan.tema}/${undangan.slug}/Nama`
    const manageUrl = `${window.location.origin}/manage/${undangan.slug}?token=${undangan.client_token}`

    const text = `Terima kasih telah mempercayakan undangan digital Anda kepada kami!\n\nBerikut adalah link undangan digital Anda:\n\nLink untuk manage undangan:\n${manageUrl}\n\nLink Undangan Preview:\n${previewUrl}\n\nSemoga undangan ini dapat menjadi bagian dari momen bahagia Anda. Jika ada yang perlu disesuaikan, kami dengan senang hati akan membantunya.\n\nYouvitation.`

    const waLink = `https://wa.me/?text=${encodeURIComponent(text)}`
    window.open(waLink, '_blank')
  }

  const handleCreate = () => {
    setFormData(initialForm)
    setAlertMsg(null)
    setIsSidebarOpen(false)
    setView('buat')
  }

  const handleDeleteUndangan = async (id: number) => {
    if (!confirm('Hapus seluruh data undangan ini?')) return
    try {
      await api.deleteUndangan(id)
      loadData()
    } catch {
      alert('Gagal menghapus data')
    }
  }

  const openEdit = async (slug: string, id: number) => {
    setAlertMsg(null)
    try {
      const res = await api.getUndanganBySlug(slug)
      const d = res.data?.data || res.data
      if (d) {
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
        setActiveId(id)
        setView('edit')
      }
    } catch {
      alert('Gagal mengambil data untuk di-edit')
    }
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
    setLoadingSubmit(true)
    setAlertMsg(null)

    const fd = new FormData()
    if (view === 'edit') {
      fd.append('_method', 'PUT')
    }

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
      } else if (key !== 'created_at' && key !== 'updated_at' && key !== 'id') {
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
      if (view === 'buat') {
        await api.createUndangan(fd)
        setAlertMsg({ type: 'success', message: 'Undangan berhasil disimpan!' })
        setView('daftar')
      } else if (view === 'edit' && activeId) {
        await api.updateUndangan(activeId, fd)
        setAlertMsg({ type: 'success', message: 'Undangan berhasil diupdate!' })
        setView('daftar')
      }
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

  // Derived analytics
  const filteredList = themeFilter === 'semua' ? list : list.filter((item) => item.tema === themeFilter)
  const totalRsvps = filteredList.reduce((acc, item) => acc + (Number(item.rsvps_count) || 0), 0)
  const uniqueThemes = Array.from(new Set(list.map((item) => item.tema).filter(Boolean)))

  const breadcrumbLabel: Record<AdminView, string> = {
    dashboard: 'Analitik',
    daftar: 'Daftar Undangan',
    buat: 'Buat Undangan',
    edit: `Edit (${formData.slug || '-'})`,
    tamu: `Tamu (${activeSlug || '-'})`,
  }

  const navigateView = (nextView: AdminView) => {
    setView(nextView)
    setIsSidebarOpen(false)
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
              <p className="sidebar-brand-sub">DIGITAL INVITATION</p>
            </div>
          </div>

          <div className="sidebar-section-label">PENGATURAN</div>

          <nav className="sidebar-nav">
            <button
              className={`nav-item ${view === 'dashboard' ? 'active' : ''}`}
              onClick={() => navigateView('dashboard')}
            >
              <span className="nav-item-left">
                <BarChart3 size={17} />
                <span>Analitik</span>
              </span>
              {view === 'dashboard' && <span className="nav-active-dot" />}
            </button>

            <button
              className={`nav-item ${view === 'daftar' || view === 'edit' || view === 'tamu' ? 'active' : ''}`}
              onClick={() => navigateView('daftar')}
            >
              <span className="nav-item-left">
                <Mail size={17} />
                <span>Daftar Undangan</span>
              </span>
              {(view === 'daftar' || view === 'edit' || view === 'tamu') && <span className="nav-active-dot" />}
            </button>

            <button
              className={`nav-item ${view === 'buat' ? 'active' : ''}`}
              onClick={handleCreate}
            >
              <span className="nav-item-left">
                <Plus size={17} />
                <span>Buat Undangan</span>
              </span>
              {view === 'buat' && <span className="nav-active-dot" />}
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
                aria-label="Pilih tema admin"
              >
                <option value="dark">Dark</option>
                <option value="white">White</option>
              </select>
            </div>

            <button className="nav-item" onClick={handleLogout} style={{ color: 'var(--admin-text-muted)' }}>
              <span className="nav-item-left">
                <LogOut size={16} />
                <span>Keluar akun</span>
              </span>
            </button>

            <div className="sidebar-copyright">YOUVITATION • ADMIN PANEL</div>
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
                <span>Dashboard</span>
                <span>/</span>
                <span className="breadcrumb-active">{breadcrumbLabel[view]}</span>
              </div>
            </div>

            <div className="topbar-profile">
              <div className="profile-avatar">
                {(adminUser?.name?.[0] || 'A').toUpperCase()}
              </div>
              <div className="profile-meta">
                <span className="profile-name">{adminUser?.name || 'Admin'}</span>
                <span className="profile-email">{adminUser?.email || 'admin@youvitation.net'}</span>
              </div>
            </div>
          </header>

          {/* CONTENT */}
          <div className="admin-content">
            {/* DASHBOARD / ANALITIK VIEW */}
            {view === 'dashboard' && (
              <div>
                <div className="admin-card">
                  <div style={{ marginBottom: '18px' }}>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, color: 'var(--admin-text)' }}>
                      Analitik Undangan
                    </h1>
                    <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', margin: '6px 0 0' }}>
                      Pantau aktivitas undangan digital, distribusi tema, dan konfirmasi RSVP secara real-time.
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                    <div className="pill-bar">
                      <button
                        className={`pill-btn ${themeFilter === 'semua' ? 'active' : ''}`}
                        onClick={() => setThemeFilter('semua')}
                      >
                        Semua
                      </button>
                      {uniqueThemes.slice(0, 5).map((t) => (
                        <button
                          key={t}
                          className={`pill-btn ${themeFilter === t ? 'active' : ''}`}
                          onClick={() => setThemeFilter(t)}
                        >
                          {t}
                        </button>
                      ))}
                    </div>

                    <button className="btn btn-outline btn-sm" onClick={loadData} disabled={loading}>
                      <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                      <span>Muat ulang</span>
                    </button>
                  </div>
                </div>

                {/* 4 KPI CARDS */}
                <div className="kpi-grid">
                  <div className="kpi-card">
                    <div>
                      <p className="kpi-title">Total Undangan</p>
                      <p className="kpi-desc">Jumlah undangan aktif yang terdaftar di sistem.</p>
                    </div>
                    <div className="kpi-value">{loading ? '—' : filteredList.length}</div>
                    <div className="kpi-footer">
                      <span className="kpi-status-good">
                        <CheckCircle2 size={14} /> Aktif
                      </span>
                      <span>• {list.length} total keseluruhan</span>
                    </div>
                  </div>

                  <div className="kpi-card">
                    <div>
                      <p className="kpi-title">Total RSVP Masuk</p>
                      <p className="kpi-desc">Akumulasi konfirmasi kehadiran dan ucapan tamu.</p>
                    </div>
                    <div className="kpi-value">{loading ? '—' : totalRsvps}</div>
                    <div className="kpi-footer">
                      <span className="kpi-status-good">
                        <CheckCircle2 size={14} /> Tersinkron
                      </span>
                      <span>• Dari semua undangan</span>
                    </div>
                  </div>

                  <div className="kpi-card">
                    <div>
                      <p className="kpi-title">Tema Terpakai</p>
                      <p className="kpi-desc">Variasi tema unik yang dipilih oleh klien.</p>
                    </div>
                    <div className="kpi-value accent">{loading ? '—' : uniqueThemes.length}</div>
                    <div className="kpi-footer">
                      <span className="kpi-status-blue">
                        <Palette size={14} /> Tema aktif
                      </span>
                      <span>• {uniqueThemes.slice(0, 2).join(', ') || 'Belum ada'}</span>
                    </div>
                  </div>

                  <div className="kpi-card">
                    <div>
                      <p className="kpi-title">Kesiapan Sistem</p>
                      <p className="kpi-desc">Status koneksi API Laravel & manajemen klien.</p>
                    </div>
                    <div className="kpi-value">100%</div>
                    <div className="kpi-footer">
                      <span className="kpi-status-good">
                        <Sparkles size={14} /> Reliable
                      </span>
                      <span>• API Terhubung</span>
                    </div>
                  </div>
                </div>

                {/* RECENT INVITATIONS TABLE */}
                <div className="admin-card">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>Undangan Terbaru</h2>
                      <p style={{ fontSize: '0.8rem', color: 'var(--admin-text-muted)', margin: '2px 0 0' }}>
                        Ringkasan undangan terakhir yang dibuat
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn btn-outline btn-sm" onClick={() => navigateView('daftar')}>
                        Lihat Semua
                      </button>
                      <button className="btn btn-primary btn-sm" onClick={handleCreate}>
                        <Plus size={15} /> Buat Undangan
                      </button>
                    </div>
                  </div>

                  <div className="admin-table-wrapper">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Slug</th>
                          <th>Tema</th>
                          <th>Mempelai</th>
                          <th>RSVP</th>
                          <th>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredList.slice(0, 5).map((l) => (
                          <tr key={l.id}>
                            <td style={{ fontWeight: 600 }}>{l.slug}</td>
                            <td><span className="badge badge-primary">{l.tema}</span></td>
                            <td>{(l.nama_panggilan_pria || '-') + ' & ' + (l.nama_panggilan_wanita || '-')}</td>
                            <td>{l.rsvps_count ?? 0}</td>
                            <td>
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <button className="btn btn-sm btn-outline" onClick={() => openGuests(l.slug)}>Tamu</button>
                                <button className="btn btn-sm btn-outline" onClick={() => openEdit(l.slug, l.id)}>Edit</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {filteredList.length === 0 && (
                          <tr>
                            <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: 'var(--admin-text-muted)' }}>
                              Belum ada data undangan.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* DAFTAR UNDANGAN VIEW */}
            {view === 'daftar' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <h1 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0 }}>Daftar Undangan</h1>
                    <p style={{ fontSize: '0.85rem', color: 'var(--admin-text-muted)', margin: '4px 0 0' }}>
                      Kelola undangan, daftar tamu, dan bagikan magic link ke klien.
                    </p>
                  </div>
                  <button className="btn btn-primary" onClick={handleCreate}>
                    <Plus size={17} /> Buat Undangan
                  </button>
                </div>

                {alertMsg && <div className={`alert alert-${alertMsg.type}`}>{alertMsg.message}</div>}

                {loading ? (
                  <div className="admin-card"><p style={{ color: 'var(--admin-text-muted)', margin: 0 }}>Memuat data via API...</p></div>
                ) : (
                  <div className="admin-table-wrapper">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Slug URL</th>
                          <th>Tema</th>
                          <th>Mempelai Wanita</th>
                          <th>Mempelai Pria</th>
                          <th>RSVP</th>
                          <th>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {list.map(l => (
                          <tr key={l.id}>
                            <td style={{ fontWeight: 600 }}>{l.slug}</td>
                            <td><span className="badge badge-success">{l.tema}</span></td>
                            <td>{l.nama_panggilan_wanita || '-'}</td>
                            <td>{l.nama_panggilan_pria || '-'}</td>
                            <td>{l.rsvps_count ?? 0}</td>
                            <td>
                              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                <button className="btn btn-sm btn-success-outline" onClick={() => handleSendToClient(l)}>Kirim Klien</button>
                                <button className="btn btn-sm btn-outline" onClick={() => openGuests(l.slug)}>Tamu</button>
                                <button className="btn btn-sm btn-outline" onClick={() => openEdit(l.slug, l.id)}>Edit</button>
                                <a href={`/themes/${l.tema}/${l.slug}/Tamu%20Undangan`} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline" title="Pratinjau">
                                  <Globe size={14} />
                                </a>
                                <button className="btn btn-sm btn-danger" onClick={() => handleDeleteUndangan(l.id)} title="Hapus">
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {list.length === 0 && (
                          <tr><td colSpan={6} style={{ textAlign: 'center', padding: '24px', color: 'var(--admin-text-muted)' }}>Tidak ada data.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAMU VIEW */}
            {view === 'tamu' && (
              <div>
                <div style={{ marginBottom: '20px' }}>
                  <button
                    className="btn btn-outline btn-sm"
                    style={{ marginBottom: '12px' }}
                    onClick={() => navigateView('daftar')}
                  >
                    <ArrowLeft size={15} /> Kembali ke Daftar
                  </button>
                  <h1 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0 }}>Daftar Tamu: {activeSlug}</h1>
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
                      placeholder="Nama Tamu"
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
                            <th>Link Undangan</th>
                            <th>Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {guests.map((g, i) => (
                            <tr key={g.id}>
                              <td>{i + 1}</td>
                              <td style={{ fontWeight: 600 }}>{g.nama_tamu}</td>
                              <td>
                                {(() => {
                                  const currentInv = list.find(l => l.slug === activeSlug)
                                  const tema = currentInv?.tema || 'mahara-jawa'
                                  const constructedUrl = `${window.location.origin}/themes/${tema}/${activeSlug}/${encodeURIComponent(g.nama_tamu)}`
                                  return (
                                    <a
                                      href={constructedUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      style={{ color: 'var(--admin-primary-light)', display: 'inline-flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}
                                    >
                                      <Globe size={14} /> Link
                                    </a>
                                  )
                                })()}
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: '6px' }}>
                                  <button
                                    className="btn btn-sm btn-success-outline"
                                    onClick={() => {
                                      const currentInv = list.find(l => l.slug === activeSlug)
                                      const tema = currentInv?.tema || 'mahara-jawa'
                                      const namaPria = currentInv?.nama_panggilan_pria || 'Mempelai Pria'
                                      const namaWanita = currentInv?.nama_panggilan_wanita || 'Mempelai Wanita'
                                      const constructedUrl = `${window.location.origin}/themes/${tema}/${activeSlug}/${encodeURIComponent(g.nama_tamu)}`
                                      const message = `Assalamu'alaikum Wr. Wb.\n\nBismillahirahmanirrahim.\nTanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i, teman sekaligus sahabat, untuk menghadiri acara pernikahan kami:\n\n${namaPria} & ${namaWanita}\n\nBerikut klik link untuk info lengkap dari acara kami :\n${constructedUrl}\n\nMerupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan untuk hadir dan memberikan doa restu.\n\nWassalamu'alaikum Wr. Wb.\n\nTerima Kasih..`
                                      const waLink = `https://wa.me/?text=${encodeURIComponent(message)}`
                                      window.open(waLink, '_blank')
                                    }}
                                  >
                                    WhatsApp
                                  </button>
                                  <button className="btn btn-sm btn-outline" onClick={() => handleEditGuest(g)}>Edit</button>
                                  <button className="btn btn-sm btn-danger" onClick={() => handleDeleteGuest(g.id)}><Trash2 size={14} /></button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {guests.length === 0 && (
                            <tr><td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: 'var(--admin-text-muted)' }}>Belum ada tamu undangan.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* BUAT / EDIT FORM VIEW */}
            {(view === 'buat' || view === 'edit') && (
              <div className="w-full">
                <div style={{ marginBottom: '20px' }}>
                  <button className="btn btn-outline btn-sm" style={{ marginBottom: '12px' }} onClick={() => navigateView('daftar')}>
                    <ArrowLeft size={15} /> Batal & Kembali
                  </button>
                  <h1 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0 }}>
                    {view === 'buat' ? 'Form Pembuatan Undangan' : `Edit Undangan: ${formData.slug}`}
                  </h1>
                </div>

                {alertMsg && <div className={`alert alert-${alertMsg.type}`}>{alertMsg.message}</div>}

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* === SLUG & TEMA === */}
                  <div className="admin-card">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Settings size={18} /> Informasi Dasar</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="form-label">Slug URL</label>
                        <input className="form-input" name="slug" required value={formData.slug} onChange={handleChange} placeholder="contoh: laras-ahmad" disabled={view === 'edit'} />
                      </div>
                      <div>
                        <label className="form-label">Tema</label>
                        <select className="form-select" name="tema" value={formData.tema} onChange={handleChange}>
                          <option value="mahara-jawa">mahara Jawa</option>
                          <option value="mahara-aceh">mahara Aceh</option>
                          <option value="mahara-japan-v2">mahara Japan v2</option>
                          <option value="mahara-chinese">mahara Chinese</option>
                          <option value="mahara-korea">mahara Korea</option>
                          <option value="mahara-bali">mahara Bali</option>
                          <option value="forest">forest</option>
                          <option value="khitan-boboboy">khitan boboboy</option>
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
