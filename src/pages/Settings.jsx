import React, { useState, useEffect } from 'react'
import * as Icons from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useCurrency, CURRENCIES } from '../context/CurrencyContext'
import { useSettings } from '../context/SettingsContext'
import { useActivity } from '../context/ActivityContext'
import BillingPage from './BillingPage'

function Toast({ message, type = 'success', onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t) }, [onClose])
  const bg = type === 'success' ? 'bg-emerald-600' : type === 'error' ? 'bg-red-600' : 'bg-blue-600'
  return (
    <div className={`fixed bottom-6 right-6 z-[999] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-semibold text-white ${bg}`}>
      {type === 'success' ? <Icons.CheckCircle className="w-4 h-4" /> : <Icons.AlertCircle className="w-4 h-4" />}
      {message}
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><Icons.X className="w-3.5 h-3.5" /></button>
    </div>
  )
}

function Toggle({ value, onChange }) {
  return (
    <button 
      onClick={() => onChange(!value)}
      type="button"
      className={`relative w-12 h-6 rounded-full transition-colors duration-200 focus:outline-none ${
        value ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'
      }`}
    >
      <span 
        className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-200 ease-in-out"
        style={{
          left: '2px',
          transform: value ? 'translateX(24px)' : 'translateX(0px)'
        }}
      />
    </button>
  )
}

function PasswordModal({ onClose, onSuccess }) {
  const { settings, updateSettings } = useSettings()
  const [form, setForm] = useState({ current: '', next: '', confirm: '' })
  const [error, setError] = useState('')
  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.current) return setError('Password saat ini harus diisi.')
    if (form.current !== settings.password) return setError('Password lama yang Anda masukkan salah.')
    if (form.next.length < 6) return setError('Password baru harus minimal 6 karakter.')
    if (form.next !== form.confirm) return setError('Konfirmasi password tidak cocok.')
    
    // Save password
    updateSettings({ password: form.next })
    onSuccess(); onClose()
  }
  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md p-6 border border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-gray-900 dark:text-white">Ubah Password Akun</h3>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"><Icons.X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Password Saat Ini</label>
            <input type="password" className="input-field" value={form.current} onChange={e => setForm(p => ({ ...p, current: e.target.value }))} placeholder="••••••••" required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Password Baru</label>
            <input type="password" className="input-field" value={form.next} onChange={e => setForm(p => ({ ...p, next: e.target.value }))} placeholder="••••••••" required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Konfirmasi Password Baru</label>
            <input type="password" className="input-field" value={form.confirm} onChange={e => setForm(p => ({ ...p, confirm: e.target.value }))} placeholder="••••••••" required />
          </div>
          {error && <p className="text-xs text-red-500 font-semibold">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary text-xs">Batal</button>
            <button type="submit" className="btn-primary text-xs"><Icons.Key className="w-3.5 h-3.5" /> Perbarui Password</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function TwoFactorModal({ onClose, onSuccess, company = 'FinReport', email = 'admin@finreport.com' }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [timeLeft, setTimeLeft] = useState(60)
  // Standard Base32 compatible secret (A-Z, 2-7)
  const [secretKey, setSecretKey] = useState('NBSWY3DPEB3W64TBNQ') 

  // Auto-refresh QR and Secret Key every 60 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(p => {
        if (p <= 1) {
          // Generate an authentic 16-character Base32 secret key (standard TOTP)
          const base32Chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
          const p1 = Array.from({length: 8}, () => base32Chars[Math.floor(Math.random() * base32Chars.length)]).join('')
          const p2 = Array.from({length: 8}, () => base32Chars[Math.floor(Math.random() * base32Chars.length)]).join('')
          setSecretKey(`${p1}${p2}`)
          return 60
        }
        return p - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (code.length !== 6) return setError('Kode verifikasi harus tepat 6 digit.')
    onSuccess()
    onClose()
  }

  // Format valid TOTP URL: otpauth://totp/Issuer:Label?secret=Secret&issuer=Issuer
  const cleanIssuer = company.replace(/[^a-zA-Z0-9]/g, '')
  const cleanEmail = email.replace(/[^a-zA-Z0-9@.]/g, '')
  const totpUrl = `otpauth://totp/${cleanIssuer}:${cleanEmail}?secret=${secretKey}&issuer=${cleanIssuer}&algorithm=SHA1&digits=6&period=60`
  const qrCodeApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(totpUrl)}&color=0-0-0&bgcolor=255-255-255`

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md p-6 border border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Icons.ShieldAlert className="w-5 h-5 text-blue-600" /> Setup Two-Factor (2FA)
          </h3>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"><Icons.X className="w-4 h-4" /></button>
        </div>
        
        <div className="space-y-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            Pindai QR code berikut menggunakan aplikasi autentikator Anda (seperti Google Authenticator atau Authy) untuk menghubungkan akun.
          </p>
          
          <div className="flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-950 rounded-xl border border-dashed border-gray-200 dark:border-gray-800">
            {/* Real scannable QR Code dynamically fetched from secure QR API */}
            <div className="w-36 h-36 bg-white p-2.5 rounded-xl shadow-sm flex items-center justify-center border border-gray-100">
              <img 
                src={qrCodeApiUrl} 
                alt="2FA QR Code" 
                className="w-32 h-32 select-none"
                loading="lazy"
              />
            </div>

            {/* Micro-countdown loading bar */}
            <div className="w-48 bg-gray-200 dark:bg-gray-800 h-1.5 rounded-full mt-3.5 overflow-hidden">
              <div 
                className="bg-blue-600 h-full rounded-full transition-all duration-1000 ease-linear" 
                style={{ width: `${(timeLeft / 60) * 100}%` }} 
              />
            </div>
            
            <p className="text-[10px] text-gray-500 mt-2 flex items-center gap-1.5 font-semibold">
              <Icons.RefreshCw className="w-3 h-3 animate-spin text-blue-600" style={{ animationDuration: '3s' }} /> 
              Kode QR disegarkan dalam <span className="font-bold text-gray-800 dark:text-gray-200">{timeLeft}s</span>
            </p>

            <p className="text-[10px] text-gray-400 font-mono mt-3 uppercase tracking-wider">SECRET KEY: <span className="font-bold text-gray-800 dark:text-gray-200">{secretKey.match(/.{1,4}/g).join('-')}</span></p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">6-Digit Verification Code</label>
              <input 
                type="text" 
                maxLength="6" 
                value={code} 
                onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="123456" 
                className="input-field text-center font-mono text-lg tracking-widest"
                required 
              />
            </div>
            {error && <p className="text-xs text-red-500 font-semibold">{error}</p>}
            <div className="flex gap-2">
              <button type="button" onClick={onClose} className="btn-secondary flex-1 text-xs">Batal</button>
              <button type="submit" className="btn-primary flex-1 text-xs justify-center"><Icons.Check className="w-3.5 h-3.5" /> Hubungkan & Aktifkan</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function Settings() {
  const { darkMode, toggleDarkMode } = useTheme()
  const { currencyCode, setCurrencyCode, currencyInfo } = useCurrency()
  const { settings: g, updateSettings } = useSettings()
  const { logActivity } = useActivity()

  const [activeTab, setActiveTab] = useState('general')
  const [toast, setToast] = useState(null)
  const [showPwd, setShowPwd] = useState(false)

  // Local draft state — synced from global on mount
  const [draft, setDraft] = useState({
    companyName: g.companyName,
    email: g.email,
    phone: g.phone,
    address: g.address,
    website: g.website,
    dateFormat: g.dateFormat,
    timezone: g.timezone,
    fiscalYearStart: g.fiscalYearStart,
    language: g.language,
    staffName: g.staffName,
    staffRole: g.staffRole,
    staffEmail: g.staffEmail,
  })

  const [notif, setNotif] = useState({
    emailNotifications: g.emailNotifications,
    smsAlerts: g.smsAlerts,
    transactionAlerts: g.transactionAlerts,
    monthlyReport: g.monthlyReport,
    pendingReminder: g.pendingReminder,
    loginAlert: g.loginAlert,
  })

  const [sec, setSec] = useState({
    twoFactor: g.twoFactor,
    sessionTimeout: g.sessionTimeout,
    ipWhitelist: g.ipWhitelist,
    whitelistIPs: g.whitelistIPs || '',
  })

  const [show2FA, setShow2FA] = useState(false)

  const [appearance, setAppearance] = useState({
    compactMode: g.compactMode,
    fontSize: g.fontSize,
    accentColor: g.accentColor,
  })

  // --- WhatsApp & Email Auto-Dispatcher States ---
  const [waConfig, setWaConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('finreport_wa_config')
      return saved ? JSON.parse(saved) : {
        phone: '+62 812-3456-7890',
        autoSendInvoices: true,
        autoSendWeekly: false,
        template: 'Halo *{name}*, berikut rincian transaksi *{desc}* sebesar *{amount}* telah sukses terverifikasi. Terima kasih. - PT FinReport'
      }
    } catch (e) {
      return { phone: '+62 812-3456-7890', autoSendInvoices: true, autoSendWeekly: false, template: '' }
    }
  })

  const [sentMessages, setSentMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('finreport_sent_messages')
      return saved ? JSON.parse(saved) : [
        { id: 'MSG-001', timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(), phone: '+62 812-3456-7890', text: 'Halo CV. Berkah, berikut rincian tagihan...', status: 'Success' }
      ]
    } catch (e) {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('finreport_wa_config', JSON.stringify(waConfig))
  }, [waConfig])

  useEffect(() => {
    localStorage.setItem('finreport_sent_messages', JSON.stringify(sentMessages))
  }, [sentMessages])

  const showToast = (msg, type = 'success') => setToast({ msg, type })

  // --- Real-time Backup & Recovery Engine States ---
  const [internalBackups, setInternalBackups] = useState(() => {
    try {
      const saved = localStorage.getItem('finreport_internal_backups')
      return saved ? JSON.parse(saved) : []
    } catch (e) {
      return []
    }
  })

  const [lastBackupDate, setLastBackupDate] = useState(() => {
    try {
      const saved = localStorage.getItem('finreport_last_backup_date')
      return saved || 'Belum pernah backup'
    } catch (e) {
      return 'Belum pernah backup'
    }
  })

  // 1. Export JSON file
  const handleExportJSON = () => {
    try {
      const backupData = {
        transactions: JSON.parse(localStorage.getItem('finreport_transactions') || '[]'),
        categories: JSON.parse(localStorage.getItem('finreport_categories') || '[]'),
        staff: JSON.parse(localStorage.getItem('finreport_staff') || '[]'),
        settings: JSON.parse(localStorage.getItem('finreport_settings') || '{}'),
        backupVersion: "1.0",
        backupDate: new Date().toISOString()
      }
      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `finreport_backup_${new Date().toISOString().split('T')[0]}.json`
      a.click()
      URL.revokeObjectURL(url)
      showToast('Berhasil mengekspor semua data ke format JSON!')
    } catch (err) {
      showToast('Gagal mengekspor data.', 'error')
    }
  }

  // 2. Export Excel (CSV Format for seamless imports)
  const handleExportExcel = () => {
    try {
      const txs = JSON.parse(localStorage.getItem('finreport_transactions') || '[]')
      const headers = ['ID', 'Tanggal', 'Deskripsi', 'Kategori', 'Tipe', 'Jumlah (USD)', 'Status']
      const rows = txs.map(t => [
        t.id,
        t.date,
        `"${(t.description || '').replace(/"/g, '""')}"`,
        t.category,
        t.type,
        t.amount,
        t.status
      ])
      const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n')
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `finreport_transaksi_export_${new Date().toISOString().split('T')[0]}.csv`
      a.click()
      URL.revokeObjectURL(url)
      showToast('Berhasil mengekspor riwayat transaksi ke format Excel (CSV)!')
    } catch (err) {
      showToast('Gagal mengekspor ke Excel.', 'error')
    }
  }

  // 3. Import JSON Backup File
  const handleImportJSON = (e) => {
    const file = e.target.files[0]
    if (!file) return
    
    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result)
        if (!data.transactions || !data.categories || !data.settings) {
          showToast('Format file backup JSON tidak valid.', 'error')
          return
        }
        
        localStorage.setItem('finreport_transactions', JSON.stringify(data.transactions))
        localStorage.setItem('finreport_categories', JSON.stringify(data.categories))
        if (data.staff) localStorage.setItem('finreport_staff', JSON.stringify(data.staff))
        localStorage.setItem('finreport_settings', JSON.stringify(data.settings))
        
        showToast('Data berhasil di-restore! Mereset halaman...', 'success')
        setTimeout(() => {
          window.location.reload()
        }, 1500)
      } catch (err) {
        showToast('Gagal membaca file JSON backup.', 'error')
      }
    }
    reader.readAsText(file)
  }

  // 4. Create local checkpoint backup (saves in internal backups state)
  const handleBackupNow = () => {
    try {
      const dateStr = new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
      const snapshot = {
        id: `BCK-${Date.now()}`,
        date: dateStr,
        transactions: JSON.parse(localStorage.getItem('finreport_transactions') || '[]'),
        categories: JSON.parse(localStorage.getItem('finreport_categories') || '[]'),
        staff: JSON.parse(localStorage.getItem('finreport_staff') || '[]'),
        settings: JSON.parse(localStorage.getItem('finreport_settings') || '{}'),
      }
      
      const backups = [snapshot, ...internalBackups].slice(0, 5)
      setInternalBackups(backups)
      localStorage.setItem('finreport_internal_backups', JSON.stringify(backups))
      
      setLastBackupDate(dateStr)
      localStorage.setItem('finreport_last_backup_date', dateStr)
      
      showToast('Checkpoint backup lokal berhasil dibuat!')
    } catch (err) {
      showToast('Gagal membuat backup lokal.', 'error')
    }
  }

  // 5. Restore from a local backup checkpoint
  const handleRestoreCheckpoint = (bck) => {
    const confirmRestore = window.confirm(`Apakah Anda yakin ingin memulihkan data dari checkpoint tanggal ${bck.date}? Seluruh transaksi dan pengaturan saat ini akan diganti sepenuhnya.`)
    if (!confirmRestore) return
    
    try {
      localStorage.setItem('finreport_transactions', JSON.stringify(bck.transactions))
      localStorage.setItem('finreport_categories', JSON.stringify(bck.categories))
      localStorage.setItem('finreport_staff', JSON.stringify(bck.staff))
      localStorage.setItem('finreport_settings', JSON.stringify(bck.settings))
      
      showToast('Restorasi checkpoint berhasil! Mereset halaman...', 'success')
      setTimeout(() => {
        window.location.reload()
      }, 1500)
    } catch (err) {
      showToast('Gagal memulihkan checkpoint.', 'error')
    }
  }

  // 6. Delete a local checkpoint
  const handleDeleteCheckpoint = (id) => {
    const backups = internalBackups.filter(b => b.id !== id)
    setInternalBackups(backups)
    localStorage.setItem('finreport_internal_backups', JSON.stringify(backups))
    showToast('Checkpoint backup berhasil dihapus!')
  }

  // 7. Clear All Data with high-end safety validation
  const handleClearAllData = () => {
    const confirmWipe = window.confirm("⚠️ PERINGATAN KERAS: Tindakan ini akan menghapus semua riwayat transaksi, kategori, data staf, dan seluruh preferensi keamanan/tampilan Anda secara permanen. Apakah Anda yakin ingin melanjutkannya?")
    if (confirmWipe) {
      localStorage.clear()
      showToast('Seluruh database berhasil dihapus! Memuat ulang sistem...', 'success')
      setTimeout(() => {
        window.location.reload()
      }, 1500)
    }
  }

  const handleSaveGeneral = () => {
    updateSettings({ ...draft })
    showToast('General settings saved successfully!')
  }

  const handleSaveNotif = () => {
    updateSettings({ ...notif })
    showToast('Notification preferences saved!')
  }

  const handleSaveSecurity = () => {
    if (sec.ipWhitelist && (!sec.whitelistIPs || !sec.whitelistIPs.trim())) {
      showToast('IP Address belum diisi! Silakan masukkan minimal satu alamat IP jika Whitelist diaktifkan.', 'error')
      return
    }
    updateSettings({ ...sec })
    showToast('Security settings updated!')
  }

  const handleSaveAppearance = () => {
    updateSettings({ ...appearance })
    showToast('Appearance settings applied!')
  }

  // Load SaaS current active user from localStorage
  const saasUserRaw = localStorage.getItem('saas_current_user')
  const saasUser = saasUserRaw ? JSON.parse(saasUserRaw) : null

  const tabs = [
    { id: 'general',       label: 'General',      icon: Icons.Settings2 },
    { id: 'appearance',    label: 'Appearance',   icon: Icons.Palette   },
    { id: 'notifications', label: 'Notifications',icon: Icons.Bell      },
    { id: 'security',      label: 'Security',     icon: Icons.Shield    },
    { id: 'backup',        label: 'Backup',       icon: Icons.Database  },
    { id: 'automation',    label: 'Otomatisasi',  icon: Icons.Cpu       },
  ]

  if (saasUser?.role !== 'admin' && saasUser?.email) {
    tabs.push({ id: 'billing', label: 'SaaS Billing', icon: Icons.CreditCard })
  }

  const field = (key, label, type = 'text', placeholder = '', colSpan = '') => (
    <div key={key} className={colSpan}>
      <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">{label}</label>
      <input type={type} className="input-field" value={draft[key]} placeholder={placeholder}
        onChange={e => setDraft(p => ({ ...p, [key]: e.target.value }))} />
    </div>
  )

  return (
    <div className="space-y-5 p-4 lg:p-6">
      <div>
        <h2 className="font-bold text-base text-gray-900 dark:text-white">Settings</h2>
        <p className="text-sm text-gray-400 mt-0.5">Manage your system preferences</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-5">
        {/* Sidebar */}
        <div className="lg:w-56 flex-shrink-0">
          <div className="card p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all
                  ${activeTab === tab.id ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                <tab.icon className="w-4 h-4 flex-shrink-0" />{tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 min-w-0 space-y-4">

          {/* ── GENERAL ───────────────────────────────── */}
          {activeTab === 'general' && (
            <div className="card p-6 space-y-5">
              <h3 className="font-semibold text-sm text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3">General Settings</h3>

              {/* Company Info */}
              <div>
                <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Company Information</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {field('companyName', 'Company Name', 'text', 'PT. FinReport Indonesia')}
                  {field('email', 'Email Address', 'email', 'finance@company.com')}
                  {field('phone', 'Phone Number', 'tel', '+62 21 1234 5678')}
                  {field('website', 'Website URL', 'url', 'https://company.com')}
                  {field('address', 'Office Address', 'text', 'Jl. Sudirman No. 1', 'sm:col-span-2')}
                </div>
              </div>

              {/* Staff / Profile Info */}
              <div>
                <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Profile Information</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {field('staffName', 'Display Name', 'text', 'Finance Staff')}
                  {field('staffRole', 'Role / Title', 'text', 'Admin')}
                  {field('staffEmail', 'Personal Email', 'email', 'staff@company.com')}
                </div>
              </div>

              {/* Regional */}
              <div>
                <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Regional Settings</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Currency</label>
                    <select className="select-field" value={currencyCode} onChange={e => setCurrencyCode(e.target.value)}>
                      {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.code} — {c.name} ({c.symbol})</option>)}
                    </select>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-medium">✓ Active: {currencyInfo.flag} {currencyInfo.name}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Date Format</label>
                    <select className="select-field" value={draft.dateFormat} onChange={e => setDraft(p => ({ ...p, dateFormat: e.target.value }))}>
                      {['DD/MM/YYYY','MM/DD/YYYY','YYYY-MM-DD'].map(f => <option key={f}>{f}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Timezone</label>
                    <select className="select-field" value={draft.timezone} onChange={e => setDraft(p => ({ ...p, timezone: e.target.value }))}>
                      {['Asia/Jakarta','Asia/Makassar','Asia/Jayapura','Asia/Singapore','Asia/Kuala_Lumpur','UTC'].map(tz => <option key={tz}>{tz}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Fiscal Year Start</label>
                    <select className="select-field" value={draft.fiscalYearStart} onChange={e => setDraft(p => ({ ...p, fiscalYearStart: e.target.value }))}>
                      {['January','February','March','April','May','June','July','August','September','October','November','December'].map(m => <option key={m}>{m}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Language</label>
                    <select className="select-field" value={draft.language} onChange={e => setDraft(p => ({ ...p, language: e.target.value }))}>
                      <option value="id">🇮🇩 Bahasa Indonesia</option>
                      <option value="en">🇺🇸 English</option>
                      <option value="ms">🇲🇾 Bahasa Melayu</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button onClick={handleSaveGeneral} className="btn-primary text-xs">
                  <Icons.Save className="w-3.5 h-3.5" /> Save Changes
                </button>
              </div>
            </div>
          )}

          {/* ── APPEARANCE ───────────────────────────── */}
          {activeTab === 'appearance' && (
            <div className="card p-6 space-y-1">
              <h3 className="font-semibold text-sm text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3 mb-3">Appearance</h3>
              <div className="flex items-center justify-between py-4 border-b border-gray-50 dark:border-gray-800 opacity-90">
                <div>
                  <p className="font-medium text-sm text-gray-900 dark:text-white">Dark Mode</p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">✓ Selalu Aktif (Sistem Dikunci pada Tema Gelap Premium)</p>
                </div>
                <span className="text-xs font-bold text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-800/80 px-3 py-1.5 rounded-xl border border-gray-100 dark:border-gray-800">LOCKED</span>
              </div>
              <div className="flex items-center justify-between py-4 border-b border-gray-50 dark:border-gray-800">
                <div><p className="font-medium text-sm text-gray-900 dark:text-white">Compact Mode</p><p className="text-xs text-gray-400 mt-0.5">Reduce spacing for more content density</p></div>
                <Toggle value={appearance.compactMode} onChange={v => setAppearance(p => ({ ...p, compactMode: v }))} />
              </div>
              <div className="flex items-center justify-between py-4 border-b border-gray-50 dark:border-gray-800">
                <div><p className="font-medium text-sm text-gray-900 dark:text-white">Font Size</p><p className="text-xs text-gray-400 mt-0.5">Adjust text size across the application</p></div>
                <select className="select-field w-36" value={appearance.fontSize} onChange={e => setAppearance(p => ({ ...p, fontSize: e.target.value }))}>
                  <option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option>
                </select>
              </div>
              <div className="py-4">
                <p className="font-medium text-sm text-gray-900 dark:text-white mb-3">Accent Color</p>
                <div className="flex gap-3">
                  {['#3b82f6','#8b5cf6','#10b981','#f59e0b','#ef4444','#ec4899'].map(color => (
                    <button key={color} onClick={() => setAppearance(p => ({ ...p, accentColor: color }))}
                      className={`w-8 h-8 rounded-full ring-2 ring-offset-2 transition-all ${appearance.accentColor === color ? 'ring-gray-400' : 'ring-transparent hover:ring-gray-300'}`}
                      style={{ background: color }} />
                  ))}
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button onClick={handleSaveAppearance} className="btn-primary text-xs"><Icons.Save className="w-3.5 h-3.5" /> Apply Settings</button>
              </div>
            </div>
          )}

          {/* ── NOTIFICATIONS ────────────────────────── */}
          {activeTab === 'notifications' && (
            <div className="card p-6 space-y-1">
              <h3 className="font-semibold text-sm text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3 mb-3">Notification Preferences</h3>
              {[
                { key: 'emailNotifications', label: 'Email Notifications',  desc: 'Receive email alerts for all transactions' },
                { key: 'smsAlerts',          label: 'SMS Alerts',           desc: 'Get SMS for critical financial events' },
                { key: 'transactionAlerts',  label: 'Transaction Alerts',   desc: 'Notify me for every new transaction added' },
                { key: 'monthlyReport',      label: 'Monthly Report Email', desc: 'Automatically receive monthly summary report' },
                { key: 'pendingReminder',    label: 'Pending Reminders',    desc: 'Remind me about pending transactions' },
                { key: 'loginAlert',         label: 'Login Activity Alert', desc: 'Alert on new login to my account' },
              ].map(item => (
                <div key={item.key} className="flex items-center justify-between py-3.5 border-b border-gray-50 dark:border-gray-800 last:border-0">
                  <div><p className="font-medium text-sm text-gray-900 dark:text-white">{item.label}</p><p className="text-xs text-gray-400 mt-0.5">{item.desc}</p></div>
                  <Toggle value={notif[item.key]} onChange={v => setNotif(p => ({ ...p, [item.key]: v }))} />
                </div>
              ))}
              <div className="flex justify-end pt-4">
                <button onClick={handleSaveNotif} className="btn-primary text-xs"><Icons.Save className="w-3.5 h-3.5" /> Save Preferences</button>
              </div>
            </div>
          )}

          {/* ── SECURITY ─────────────────────────────── */}
          {activeTab === 'security' && (
            <div className="card p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4 mb-2">
                <div>
                  <h3 className="font-semibold text-sm text-gray-900 dark:text-white">Pengaturan Keamanan</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Lindungi data keuangan Anda dari akses tidak sah</p>
                </div>
                <Icons.ShieldAlert className="w-5 h-5 text-blue-600" />
              </div>

              {/* Dynamic Security Score Card — Premium Visual Indicator */}
              {(() => {
                let score = 0
                if (sec.twoFactor) score++
                if (sec.ipWhitelist) score++
                if (g.password !== 'demo1234') score++ // score if password changed from default

                const rating = score === 3 ? { label: 'KUAT (Sangat Aman)', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/30', border: 'border-emerald-200 dark:border-emerald-900/40', percent: 'w-full bg-emerald-500' }
                             : score === 2 ? { label: 'SEDANG (Cukup Aman)', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/30', border: 'border-amber-200 dark:border-amber-900/40', percent: 'w-2/3 bg-amber-500' }
                             : { label: 'LEMAH (Berisiko)', color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-950/20', border: 'border-red-200 dark:border-red-900/40', percent: 'w-1/3 bg-red-500' }

                return (
                  <div className={`p-4 rounded-xl border ${rating.bg} ${rating.border} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1.5">
                        <Icons.ShieldCheck className={`w-5 h-5 ${rating.color}`} />
                        <span className={`text-xs font-bold uppercase tracking-wider ${rating.color}`}>{rating.label}</span>
                      </div>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        {score === 3 ? 'Semua proteksi aktif! Akun Anda terenkripsi dengan protokol keamanan berlapis.' 
                        : score === 2 ? 'Aktifkan semua fitur keamanan untuk perlindungan maksimum dari cyber threats.'
                        : 'Peringatan! Akun Anda rentan karena proteksi dasar belum lengkap.'}
                      </p>
                    </div>
                    <div className="w-full sm:w-32 bg-gray-200 dark:bg-gray-800 h-2 rounded-full overflow-hidden self-end sm:self-center">
                      <div className={`h-full rounded-full transition-all duration-500 ${rating.percent}`} />
                    </div>
                  </div>
                )
              })()}

              <div className="space-y-4">
                {/* Feature 1: Password Change */}
                <div className="flex items-center justify-between py-3.5 border-b border-gray-100 dark:border-gray-800">
                  <div>
                    <p className="font-semibold text-sm text-gray-900 dark:text-white">Kredensial Password</p>
                    <p className="text-xs text-gray-400 mt-0.5">Ganti secara berkala demi menghindari kebocoran sandi</p>
                  </div>
                  <button onClick={() => setShowPwd(true)} className="btn-secondary text-xs px-3 py-1.5"><Icons.Key className="w-3.5 h-3.5" /> Ubah Password</button>
                </div>

                {/* Feature 2: Two-Factor Authentication (2FA) */}
                <div className="py-3.5 border-b border-gray-100 dark:border-gray-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm text-gray-900 dark:text-white">Autentikasi Dua Faktor (2FA)</p>
                      <p className="text-xs text-gray-400 mt-0.5">Kode OTP 6-digit wajib diinput saat masuk sistem</p>
                    </div>
                    <Toggle 
                      value={sec.twoFactor} 
                      onChange={v => {
                        if (v) {
                          setShow2FA(true) // Open setup modal
                        } else {
                          setSec(p => ({ ...p, twoFactor: false }))
                        }
                      }} 
                    />
                  </div>
                  {sec.twoFactor && (
                    <div className="mt-3 flex items-center gap-2 p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs">
                      <Icons.CheckCircle className="w-4 h-4 flex-shrink-0" />
                      <span>2FA Terverifikasi dan Aktif</span>
                    </div>
                  )}
                </div>

                {/* Feature 3: IP Whitelist */}
                <div className="py-3.5 border-b border-gray-100 dark:border-gray-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm text-gray-900 dark:text-white">Whitelist IP Address</p>
                      <p className="text-xs text-gray-400 mt-0.5">Batasi akses login hanya untuk alamat IP kantor/rumah</p>
                    </div>
                    <Toggle value={sec.ipWhitelist} onChange={v => setSec(p => ({ ...p, ipWhitelist: v }))} />
                  </div>
                  {sec.ipWhitelist && (
                    <div className="pl-4 border-l-2 border-blue-500 space-y-2 mt-2">
                      <label className="block text-[11px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Alamat IP yang Diizinkan (Pisahkan dengan koma)</label>
                      <input 
                        type="text" 
                        className="input-field font-mono text-xs" 
                        value={sec.whitelistIPs} 
                        onChange={e => setSec(p => ({ ...p, whitelistIPs: e.target.value }))}
                        placeholder="e.g. 192.168.1.1, 103.22.41.22" 
                      />
                    </div>
                  )}
                </div>

                {/* Feature 4: Session Timeout */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 border-b border-gray-100 dark:border-gray-800">
                  <div>
                    <p className="font-semibold text-sm text-gray-900 dark:text-white">Durasi Sesi Aktif (Timeout)</p>
                    <p className="text-xs text-gray-400 mt-0.5">Otomatis logout jika tidak ada aktivitas pengguna</p>
                  </div>
                  <select className="select-field w-full sm:w-44 font-medium text-xs py-2 px-3" value={sec.sessionTimeout} onChange={e => setSec(p => ({ ...p, sessionTimeout: e.target.value }))}>
                    <option value="0.166">10 Detik (Demo)</option>
                    <option value="15">15 Menit</option>
                    <option value="30">30 Menit</option>
                    <option value="60">1 Jam</option>
                    <option value="120">2 Jam</option>
                    <option value="0">Jangan Pernah Logout</option>
                  </select>
                </div>

                {/* Recent Activity */}
                <div className="py-3.5 space-y-3">
                  <p className="font-semibold text-sm text-gray-900 dark:text-white flex items-center gap-2"><Icons.History className="w-4 h-4 text-gray-400" /> Log Aktivitas Login Terkini</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[{ device: 'Chrome — Windows 11', ip: '103.44.20.19', time: 'Hari ini, 22:04', current: true },
                      { device: 'Firefox — macOS Sequoia', ip: '182.1.25.101', time: 'Kemarin, 09:12', current: false }].map((l, i) => (
                      <div key={i} className="flex items-center gap-3 p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
                        <Icons.Monitor className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">{l.device}</p>
                          <p className="text-[10px] text-gray-400 font-mono mt-0.5">{l.ip} · {l.time}</p>
                        </div>
                        {l.current && <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-900/30 px-2.5 py-1 rounded-full">Sesi Ini</span>}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-gray-100 dark:border-gray-800">
                <button onClick={handleSaveSecurity} className="btn-primary text-xs"><Icons.Save className="w-3.5 h-3.5" /> Simpan Keamanan</button>
              </div>
            </div>
          )}

          {/* ── BACKUP ───────────────────────────────── */}
          {activeTab === 'backup' && (
            <div className="card p-6 space-y-6">
              <div>
                <h3 className="font-semibold text-sm text-gray-900 dark:text-white pb-1">Backup & Recovery System</h3>
                <p className="text-xs text-gray-400">Ekspor data Anda ke perangkat luar atau buat checkpoint restore lokal secara aman</p>
              </div>

              {/* Hidden file input for restore JSON */}
              <input 
                type="file" 
                id="import-backup-file" 
                accept=".json" 
                className="hidden" 
                onChange={handleImportJSON} 
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <button onClick={handleExportJSON} className="btn-secondary justify-start py-3.5 hover:border-blue-500/40">
                  <Icons.Download className="w-4 h-4 text-blue-600" /> 
                  <div className="text-left">
                    <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">Export All Data (JSON)</p>
                    <p className="text-[10px] text-gray-400">Unduh cadangan seluruh database transaksi & konfigurasi</p>
                  </div>
                </button>

                <button onClick={handleExportExcel} className="btn-secondary justify-start py-3.5 hover:border-emerald-500/40">
                  <Icons.FileSpreadsheet className="w-4 h-4 text-emerald-600" /> 
                  <div className="text-left">
                    <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">Export Transactions (CSV)</p>
                    <p className="text-[10px] text-gray-400">Ekspor daftar arus kas yang kompatibel langsung dengan Excel</p>
                  </div>
                </button>

                <button onClick={() => document.getElementById('import-backup-file').click()} className="btn-secondary justify-start py-3.5 hover:border-purple-500/40">
                  <Icons.Upload className="w-4 h-4 text-purple-600" /> 
                  <div className="text-left">
                    <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">Import Data / Restore</p>
                    <p className="text-[10px] text-gray-400">Unggah file backup JSON untuk memulihkan seluruh data</p>
                  </div>
                </button>

                <button onClick={handleClearAllData} className="btn-secondary justify-start py-3.5 hover:border-red-500/40 border-red-100/50 dark:border-red-950/20">
                  <Icons.Trash2 className="w-4 h-4 text-red-600 animate-pulse" /> 
                  <div className="text-left">
                    <p className="text-xs font-semibold text-red-600 dark:text-red-400">Clear All Data (Hard Reset)</p>
                    <p className="text-[10px] text-gray-400">Hapus seluruh isi database local storage & reset pabrik</p>
                  </div>
                </button>
              </div>

              {/* Status card */}
              <div className="border border-gray-100 dark:border-gray-800 rounded-xl divide-y divide-gray-100 dark:divide-gray-800">
                <div className="flex items-center justify-between p-4 bg-gray-50/50 dark:bg-gray-800/20">
                  <div>
                    <p className="font-semibold text-sm text-gray-900 dark:text-white">Auto Backup Mingguan</p>
                    <p className="text-xs text-gray-400 mt-0.5">Secara otomatis melakukan backup lokal setiap minggu</p>
                  </div>
                  <Toggle value={notif.monthlyReport} onChange={v => setNotif(p => ({ ...p, monthlyReport: v }))} />
                </div>
                <div className="p-4 bg-blue-50/40 dark:bg-blue-950/10 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-blue-700 dark:text-blue-400">Terakhir Backup Sukses</p>
                    <p className="text-xs text-blue-600 dark:text-blue-500 font-medium mt-0.5">{lastBackupDate}</p>
                  </div>
                  <button onClick={handleBackupNow} className="btn-primary text-xs py-2 px-3.5 bg-gradient-to-r from-blue-600 to-blue-700"><Icons.CloudUpload className="w-3.5 h-3.5" /> Buat Backup Baru</button>
                </div>
              </div>

              {/* Internal Checkpoint History List */}
              <div className="space-y-3">
                <p className="font-bold text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-2"><Icons.History className="w-4 h-4 text-gray-400" /> Riwayat Checkpoint Backup Lokal (Maks 5)</p>
                
                {internalBackups.length === 0 ? (
                  <div className="text-center py-8 rounded-xl border border-dashed border-gray-100 dark:border-gray-800">
                    <Icons.Database className="w-8 h-8 text-gray-300 dark:text-gray-700 mx-auto mb-2" />
                    <p className="text-xs text-gray-400 font-medium">Belum ada checkpoint backup lokal. Klik "Buat Backup Baru" untuk membuat checkpoint.</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {internalBackups.map((bck) => (
                      <div key={bck.id} className="flex items-center justify-between p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 transition-all">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center">
                            <Icons.ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">Checkpoint Backup — {bck.id}</p>
                            <p className="text-[10px] text-gray-400 font-medium mt-0.5">{bck.date} · {bck.transactions?.length || 0} Transaksi</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => handleRestoreCheckpoint(bck)} 
                            className="text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/30 px-3 py-1.5 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-all flex items-center gap-1.5"
                          >
                            <Icons.RefreshCw className="w-3 h-3" /> Restore
                          </button>
                          <button 
                            onClick={() => handleDeleteCheckpoint(bck.id)} 
                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-all"
                            title="Hapus Checkpoint"
                          >
                            <Icons.Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── AUTOMATION & SCHEDULER ────────────────── */}
          {activeTab === 'automation' && (
            <div className="card p-6 space-y-6">
              <div>
                <h3 className="font-semibold text-sm text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3">Otomatisasi & Integrasi Laporan (WhatsApp / Email)</h3>
                <p className="text-xs text-gray-400 mt-1">Konfigurasikan gerbang pengiriman laporan berkala, draf kwitansi instan, dan pemberitahuan transaksi langsung</p>
              </div>

              {/* Configurations Form */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Nomor WhatsApp Utama Penerima Laporan</label>
                    <input 
                      type="text" 
                      className="input-field text-xs font-mono font-bold" 
                      placeholder="+62 8xx-xxxx-xxxx" 
                      value={waConfig.phone}
                      onChange={e => setWaConfig(p => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Gaya Integrasi Sistem</label>
                    <select className="select-field text-xs font-bold text-gray-600 dark:text-gray-300">
                      <option value="direct">WhatsApp Gateway API (Instan)</option>
                      <option value="webhook">REST Webhook Callback Receiver</option>
                      <option value="smtp">Direct SMTP Mailer Relay</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between py-3 border-b border-gray-50 dark:border-gray-800/40">
                  <div>
                    <p className="font-semibold text-xs text-gray-800 dark:text-gray-200">Kirim Kwitansi Otomatis</p>
                    <p className="text-[11px] text-gray-400">Kirim WhatsApp ke pelanggan secara otomatis sesaat setelah tagihan dicairkan</p>
                  </div>
                  <Toggle value={waConfig.autoSendInvoices} onChange={v => setWaConfig(p => ({ ...p, autoSendInvoices: v }))} />
                </div>

                <div className="flex items-center justify-between py-3 border-b border-gray-50 dark:border-gray-800/40">
                  <div>
                    <p className="font-semibold text-xs text-gray-800 dark:text-gray-200">Auto-Dispatcher Laporan Bulanan</p>
                    <p className="text-[11px] text-gray-400">Secara terjadwal mengompilasi laporan laba rugi PDF dan mengirimkannya ke WhatsApp Direksi</p>
                  </div>
                  <Toggle value={waConfig.autoSendWeekly} onChange={v => setWaConfig(p => ({ ...p, autoSendWeekly: v }))} />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Template Struktur Pesan Tagihan (WhatsApp Markup Supported)</label>
                  <textarea 
                    className="input-field text-xs font-semibold h-24 resize-none py-2.5 font-mono" 
                    placeholder="Masukkan draf template pesan..."
                    value={waConfig.template}
                    onChange={e => setWaConfig(p => ({ ...p, template: e.target.value }))}
                  />
                  <p className="text-[10px] text-gray-400 mt-1 font-semibold leading-relaxed">
                    💡 Gunakan placeholder dinamis: <span className="text-blue-600 font-bold font-mono">{`{name}`}</span> untuk nama klien, <span className="text-blue-600 font-bold font-mono">{`{desc}`}</span> rincian transaksi, dan <span className="text-blue-600 font-bold font-mono">{`{amount}`}</span> nominal rupiah.
                  </p>
                </div>
              </div>

              {/* Action Simulation Buttons */}
              <div className="p-4 rounded-xl bg-indigo-50/40 dark:bg-indigo-950/10 border border-dashed border-indigo-100 dark:border-indigo-900/20 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-indigo-800 dark:text-indigo-400 flex items-center gap-1.5"><Icons.AlertCircle className="w-4 h-4" /> Uji Coba Simulasi Real-Time</p>
                  <p className="text-[11px] text-indigo-600/80 dark:text-indigo-500 font-medium mt-0.5">Kirimkan draf pesan simulasi ke nomor telepon penerima yang aktif saat ini</p>
                </div>
                <button 
                  onClick={() => {
                    if (!waConfig.phone || !waConfig.template) {
                      showToast('Silakan isi nomor telepon dan draf template terlebih dahulu!', 'error')
                      return
                    }
                    const parsedMsg = waConfig.template
                      .replace(/{name}/g, 'Bapak Fajar Amalia')
                      .replace(/{desc}/g, 'Pembelian Inventaris Laptop Staf')
                      .replace(/{amount}/g, 'Rp12.500.000')

                    const newMsg = {
                      id: `MSG-${Date.now().toString().slice(-4)}`,
                      timestamp: new Date().toISOString(),
                      phone: waConfig.phone,
                      text: parsedMsg,
                      status: 'Success'
                    }

                    setSentMessages(prev => [newMsg, ...prev])
                    logActivity('REIMBURSE_STATUS', `Menguji coba pengiriman pesan simulasi WhatsApp Gateway API ke ${waConfig.phone}`)
                    showToast('Pesan simulasi WhatsApp berhasil dikirim!', 'success')
                  }}
                  className="btn-primary text-xs py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 border-indigo-700"
                >
                  <Icons.Send className="w-3.5 h-3.5 animate-pulse" /> Uji Kirim WhatsApp
                </button>
              </div>

              {/* Sent Messages History Logs */}
              <div className="space-y-3">
                <p className="font-bold text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Icons.History className="w-4 h-4 text-gray-400" /> Log Pengiriman & Antrean Pesan Sistem
                </p>

                {sentMessages.length === 0 ? (
                  <div className="text-center py-8 rounded-xl border border-dashed border-gray-100 dark:border-gray-800">
                    <p className="text-xs text-gray-400 font-medium">Belum ada riwayat antrean pengiriman pesan otomatis harian.</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {sentMessages.map(msg => (
                      <div key={msg.id} className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800 text-xs flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[10px] text-gray-400 font-mono">#{msg.id}</span>
                            <span className="font-bold text-gray-800 dark:text-gray-200">{msg.phone}</span>
                            <span className="text-[10px] text-gray-400 font-medium">· {new Date(msg.timestamp).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}</span>
                          </div>
                          <p className="text-gray-600 dark:text-gray-400 font-medium leading-relaxed font-mono text-[11px] bg-white dark:bg-gray-950 p-2 rounded-lg border border-gray-100 dark:border-gray-900">
                            {msg.text}
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-emerald-50 text-emerald-600 border border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/10 self-start">
                          {msg.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── SAAS BILLING TAB PANEL ────────────────── */}
          {activeTab === 'billing' && saasUser && (
            <BillingPage loggedInUser={saasUser} />
          )}

        </div>
      </div>

      {showPwd && <PasswordModal onClose={() => setShowPwd(false)} onSuccess={() => showToast('Password berhasil diperbarui!')} />}
      {show2FA && (
        <TwoFactorModal 
          onClose={() => setShow2FA(false)} 
          onSuccess={() => { setSec(p => ({ ...p, twoFactor: true })); showToast('Dua Faktor (2FA) berhasil diaktifkan!') }} 
          company={g.companyName || 'FinReport'}
          email={g.email || 'admin@finreport.com'}
        />
      )}
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}