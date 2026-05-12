import React, { useState, useEffect } from 'react'
import * as Icons from 'lucide-react'
import { useSettings } from '../context/SettingsContext'

export default function Login({ onLogin }) {
  const { settings } = useSettings()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [userIp, setUserIp] = useState('Fetching IP...')
  const [expiredNotice, setExpiredNotice] = useState(false)

  useEffect(() => {
    if (localStorage.getItem('saas_expired_notice') === 'true') {
      setExpiredNotice(true)
      localStorage.removeItem('saas_expired_notice')
    }
  }, [])

  // Fetch the user's actual public IP to make Whitelisting 100% active and realistic!
  useEffect(() => {
    fetch('https://api.ipify.org?format=json')
      .then(res => res.json())
      .then(data => {
        if (data && data.ip) {
          setUserIp(data.ip)
        } else {
          setUserIp('192.168.1.1')
        }
      })
      .catch(() => {
        setUserIp('192.168.1.1') // fall back to standard local IP if offline
      })
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    setTimeout(() => {
      // 1. IP Whitelisting Check (if enabled in settings)
      if (settings.ipWhitelist) {
        const allowedIPs = (settings.whitelistIPs || '')
          .split(',')
          .map(ip => ip.trim())
          .filter(Boolean)
        
        // Match user's fetched public IP with list.
        if (allowedIPs.length > 0 && !allowedIPs.includes(userIp)) {
          setError(`Akses Ditolak! IP Anda (${userIp}) tidak terdaftar dalam Whitelist IP. Silakan daftarkan IP ini di Settings terlebih dahulu.`)
          setLoading(false)
          return
        }
      }

      // 2. SaaS User Database Check
      const enteredEmail = email.toLowerCase()
      const savedUsers = JSON.parse(localStorage.getItem('saas_users') || '[]')
      const matchedUser = savedUsers.find(u => u.email.toLowerCase() === enteredEmail)

      // Fallback check: Standard hardcoded company credentials from settings
      const validCompanyEmail = (settings.email || 'finance@finreport.com').toLowerCase()
      const validStaffEmail = (settings.staffEmail || 'finance@company.com').toLowerCase()
      const validPassword = settings.password || 'demo1234'

      if (matchedUser) {
        if (matchedUser.password !== password) {
          setError('Sandi yang Anda masukkan salah!')
          setLoading(false)
          return
        }
        // Check Subscription status and gate accordingly
        if (matchedUser.status === 'inactive' || matchedUser.status === 'pending_verification') {
          // Store current user session in local storage first
          localStorage.setItem('saas_current_user', JSON.stringify(matchedUser))
          onLogin(matchedUser, 'checkout') // Callback with redirect target
          setLoading(false)
          return
        }

        if (matchedUser.status === 'expired') {
          localStorage.setItem('saas_current_user', JSON.stringify(matchedUser))
          onLogin(matchedUser, 'pricing')
          setLoading(false)
          return
        }

        // Active, Trial, Cancelled (till end of billing) are allowed to access dashboard!
        localStorage.setItem('saas_current_user', JSON.stringify(matchedUser))
        onLogin(matchedUser, 'app')
      } else if ((enteredEmail === validCompanyEmail || enteredEmail === validStaffEmail) && password === validPassword) {
        // Admin default fallback
        const defaultAdmin = savedUsers.find(u => u.role === 'admin') || {
          id: 'USR-ADMIN',
          companyName: settings.companyName || 'FinReport Enterprise',
          staffName: settings.staffName || 'SaaS Super Admin',
          email: validCompanyEmail,
          status: 'active',
          role: 'admin',
          plan: 'Enterprise'
        }
        localStorage.setItem('saas_current_user', JSON.stringify(defaultAdmin))
        onLogin(defaultAdmin, 'app')
      } else {
        setError('Kombinasi email atau password salah.')
        setLoading(false)
      }
    }, 1200)
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Glow */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 shadow-xl shadow-blue-500/25 mb-4">
            <Icons.TrendingUp className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">FinReport</h1>
          <p className="text-xs text-slate-400 mt-1">Sistem Informasi Laporan Keuangan SaaS</p>
        </div>

        {/* Card */}
        <div className="bg-slate-900/60 border border-white/5 rounded-3xl p-8 backdrop-blur-md shadow-2xl">
          <div className="mb-6 flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-white">Selamat Datang</h2>
              <p className="text-xs text-slate-400 mt-1">Masuk untuk mengakses dashboard Anda</p>
            </div>
            <button 
              type="button" 
              onClick={() => onLogin(null, 'landing')}
              className="text-[10px] font-bold text-blue-400 hover:underline flex items-center gap-1"
            >
              <Icons.ArrowLeft className="w-3.5 h-3.5" /> Beranda
            </button>
          </div>

          {expiredNotice && (
            <div className="mb-4 flex flex-col gap-1 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-xs text-red-400">
              <div className="flex items-center gap-2 font-bold text-red-300">
                <Icons.AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <span>Subscription Sudah Kadaluarsa</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                Masa aktif paket berlangganan Anda telah habis. Silakan lakukan langganan kembali untuk melanjutkan akses ke seluruh fitur dan pembukuan FinReport Anda.
              </p>
            </div>
          )}

          {error && (
            <div className="mb-4 flex items-center gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs font-semibold text-red-400 animate-pulse">
              <Icons.AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="leading-relaxed">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Alamat Email</label>
              <div className="relative">
                <Icons.Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  placeholder="admin@finreport.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="input-field pl-10 bg-slate-950/40 border-white/5"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Sandi Akun</label>
              <div className="relative">
                <Icons.Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Masukkan sandi akun"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="input-field pl-10 pr-10 bg-slate-950/40 border-white/5"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <Icons.EyeOff className="w-4 h-4" /> : <Icons.Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-white/10 bg-slate-950 text-blue-600 focus:ring-blue-500" />
                <span className="text-xs text-slate-400">Ingat saya</span>
              </label>
              <button type="button" className="text-xs text-blue-400 font-medium hover:underline">Lupa sandi?</button>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3.5 mt-2 bg-gradient-to-r from-blue-600 to-indigo-600">
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Masuk Sistem <Icons.ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/5">
            <p className="text-xs text-center text-slate-500">
              Belum memiliki akun?{' '}
              <button onClick={() => onLogin(null, 'pricing')} className="text-blue-400 font-semibold hover:underline">Mulai Berlangganan</button>
            </p>
          </div>
        </div>

        {/* Demo hints */}
        <div className="mt-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl p-4 text-center space-y-1.5 text-slate-400">
          <p className="text-xs text-blue-400 font-bold uppercase tracking-wider">Kredensial Pengujian SaaS</p>
          <div className="grid grid-cols-1 gap-1 text-[10px] text-left max-w-xs mx-auto font-mono">
            <p>1. <span className="text-white font-bold">admin@finreport.com</span> (Enterprise Admin)</p>
            <p>2. <span className="text-white font-bold">user@example.com</span> (Active Pro User)</p>
            <p>3. <span className="text-white font-bold">expired@example.com</span> (Expired Plan User)</p>
            <p className="text-center text-[10px] text-blue-400/80 mt-1 font-bold">Sandi untuk Semua: demo1234</p>
          </div>
        </div>

        <p className="text-center text-xs text-slate-600 mt-6">
          &copy; 2026 FinReport. Hak cipta dilindungi undang-undang.
        </p>
      </div>
    </div>
  )
}