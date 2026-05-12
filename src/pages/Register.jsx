import React, { useState } from 'react'
import * as Icons from 'lucide-react'

export default function Register({ setView, selectedPlan, setSelectedPlan, onRegisterSuccess }) {
  const [form, setForm] = useState({
    companyName: '',
    staffName: '',
    email: '',
    password: '',
    confirm: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price)
  }

  const handleRegister = (e) => {
    e.preventDefault()
    setError('')

    if (!selectedPlan) {
      setError('Silakan pilih paket langganan Anda terlebih dahulu!')
      return
    }

    if (form.password.length < 6) {
      setError('Password harus minimal 6 karakter.')
      return
    }

    if (form.password !== form.confirm) {
      setError('Konfirmasi password tidak sesuai.')
      return
    }

    setLoading(true)

    setTimeout(() => {
      try {
        const savedUsers = JSON.parse(localStorage.getItem('saas_users') || '[]')
        
        // Check if email already registered
        const exists = savedUsers.some(u => u.email.toLowerCase() === form.email.toLowerCase())
        if (exists) {
          setError('Alamat email sudah terdaftar. Silakan login atau gunakan email lain!')
          setLoading(false)
          return
        }

        const newUser = {
          id: `USR-${Date.now()}`,
          companyName: form.companyName,
          staffName: form.staffName,
          email: form.email,
          password: form.password,
          plan: selectedPlan.id,
          billingCycle: selectedPlan.billingCycle,
          price: selectedPlan.price,
          status: 'inactive', // inactive until they pay on checkout
          role: 'user',
          createdAt: new Date().toISOString()
        }

        // Save to saas_users database list
        const updatedUsers = [...savedUsers, newUser]
        localStorage.setItem('saas_users', JSON.stringify(updatedUsers))

        // Set current active user context
        localStorage.setItem('saas_current_user', JSON.stringify(newUser))

        onRegisterSuccess(newUser)
        setView('checkout')
      } catch (err) {
        setError('Terjadi kesalahan pendaftaran. Coba kembali.')
      } finally {
        setLoading(false)
      }
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col justify-center py-12 px-6 lg:px-8 relative overflow-hidden">
      {/* Glow */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] -z-10 pointer-events-none" />

      <div className="max-w-4xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Form Register Column */}
        <div className="md:col-span-7 bg-slate-900/50 border border-white/5 rounded-3xl p-8 backdrop-blur-md shadow-2xl">
          <div className="flex items-center gap-2 mb-6 justify-center md:justify-start cursor-pointer" onClick={() => setView('landing')}>
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow shadow-blue-500/20">
              <Icons.TrendingUp className="w-4.5 h-4.5" />
            </div>
            <span className="font-bold text-base text-white">FinReport SaaS</span>
          </div>

          <div className="mb-6 text-center md:text-left">
            <h2 className="text-xl font-bold text-white">Pendaftaran Akun Baru</h2>
            <p className="text-xs text-slate-400 mt-1">Langkah awal otomatisasi laporan keuangan modern Anda</p>
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs font-semibold text-red-400 animate-pulse">
              <Icons.AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Nama Perusahaan / Toko</label>
                <div className="relative">
                  <Icons.Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="e.g. CV. Berkah Makmur"
                    className="input-field pl-10"
                    value={form.companyName}
                    onChange={e => setForm(p => ({ ...p, companyName: e.target.value }))}
                    required 
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Nama Staff / Admin Anda</label>
                <div className="relative">
                  <Icons.User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="e.g. Fajar Hidayat"
                    className="input-field pl-10"
                    value={form.staffName}
                    onChange={e => setForm(p => ({ ...p, staffName: e.target.value }))}
                    required 
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Email Akun</label>
              <div className="relative">
                <Icons.Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input 
                  type="email" 
                  placeholder="e.g. fajar@perusahaan.com"
                  className="input-field pl-10"
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  required 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Sandi Akun</label>
                <div className="relative">
                  <Icons.Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                    type="password" 
                    placeholder="Minimal 6 karakter"
                    className="input-field pl-10"
                    value={form.password}
                    onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                    required 
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Konfirmasi Sandi</label>
                <div className="relative">
                  <Icons.ShieldCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                    type="password" 
                    placeholder="Ketik ulang sandi"
                    className="input-field pl-10"
                    value={form.confirm}
                    onChange={e => setForm(p => ({ ...p, confirm: e.target.value }))}
                    required 
                  />
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="btn-primary w-full justify-center py-3.5 font-bold text-xs mt-4 hover:shadow-lg hover:shadow-blue-500/20"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Daftar Akun & Lanjut ke Pembayaran <Icons.ArrowRight className="w-4 h-4" /></>
              )}
            </button>

            <p className="text-[11px] text-center text-slate-500 mt-4">
              Sudah memiliki akun?{' '}
              <button type="button" onClick={() => setView('login')} className="text-blue-400 font-semibold hover:underline">Masuk Aplikasi</button>
            </p>
          </form>
        </div>

        {/* Selected Plan Summary Column */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-slate-900/50 border border-white/5 rounded-3xl p-6 backdrop-blur-md">
            <h3 className="font-extrabold text-sm text-white mb-4 flex items-center gap-2 pb-3 border-b border-white/5">
              <Icons.ShoppingCart className="w-4 h-4 text-blue-400" /> Detail Pemesanan
            </h3>

            {selectedPlan ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/25">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-blue-400">PAKET TERPILIH</span>
                  <h4 className="font-extrabold text-base text-white mt-1">{selectedPlan.name}</h4>
                  <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider font-semibold">
                    Billing: {selectedPlan.billingCycle === 'yearly' ? 'Tahunan (Hemat 2 Bln)' : 'Bulanan'}
                  </p>
                </div>

                <div className="flex justify-between items-center text-xs py-2 border-b border-white/5">
                  <span className="text-slate-400">Harga Berlangganan:</span>
                  <span className="font-bold text-white font-mono">{formatPrice(selectedPlan.price)}</span>
                </div>

                <div className="flex justify-between items-center text-xs py-1 border-b border-white/5">
                  <span className="text-slate-400">Biaya Admin (PPN):</span>
                  <span className="font-bold text-emerald-400 font-mono">Rp 0 (FREE)</span>
                </div>

                <div className="flex justify-between items-center pt-3 text-sm font-extrabold text-white">
                  <span>TOTAL TAGIHAN:</span>
                  <span className="font-mono text-blue-400 text-base">{formatPrice(selectedPlan.price)}</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-xs text-slate-500 italic">Belum ada paket yang dipilih.</p>
                <button 
                  onClick={() => setView('pricing')}
                  className="mt-3 text-xs text-blue-400 font-bold hover:underline"
                >
                  Pilih Paket Harga
                </button>
              </div>
            )}
          </div>

          <div className="bg-slate-900/50 border border-white/5 rounded-3xl p-6 text-center space-y-3">
            <Icons.Lock className="w-8 h-8 text-blue-400 mx-auto" />
            <h4 className="font-bold text-xs text-white">Enkripsi Pengamanan SSL</h4>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Seluruh transaksi pendaftaran dan pemrosesan pembayaran terlindungi penuh oleh sertifikat enkripsi SSL berstandar militer.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
