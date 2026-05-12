import React, { useState, useEffect } from 'react'
import * as Icons from 'lucide-react'

export default function BillingPage({ loggedInUser, setView, onUpdateUser }) {
  const [payments, setPayments] = useState([])
  const [activeUser, setActiveUser] = useState(loggedInUser)

  useEffect(() => {
    // Load local payments log
    const logs = JSON.parse(localStorage.getItem('saas_payments') || '[]')
    const userEmail = activeUser ? activeUser.email : ''
    const filteredLogs = logs.filter(p => p.email.toLowerCase() === userEmail.toLowerCase())
    setPayments(filteredLogs)
  }, [activeUser])

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price || 0)
  }

  const handleSimulateCancel = () => {
    const confirmCancel = window.confirm("Apakah Anda yakin ingin membatalkan paket langganan aktif Anda? Sesi dashboard Anda akan dinonaktifkan di akhir siklus billing saat ini.")
    if (!confirmCancel) return

    try {
      const updatedUser = { ...activeUser, status: 'cancelled' }
      setActiveUser(updatedUser)
      
      // Update global context & db
      localStorage.setItem('saas_current_user', JSON.stringify(updatedUser))
      const allUsers = JSON.parse(localStorage.getItem('saas_users') || '[]')
      const updatedList = allUsers.map(u => u.email.toLowerCase() === activeUser.email.toLowerCase() ? { ...u, status: 'cancelled' } : u)
      localStorage.setItem('saas_users', JSON.stringify(updatedList))

      if (onUpdateUser) onUpdateUser(updatedUser)
      alert("Langganan berhasil dibatalkan. Status akun Anda sekarang 'cancelled' (Dibatalkan).")
    } catch (err) {
      alert("Gagal membatalkan langganan.")
    }
  }

  const handleSimulateUpgrade = (newPlanId, price) => {
    const confirmUpgrade = window.confirm(`Apakah Anda yakin ingin mengganti paket langganan Anda menjadi ${newPlanId} Plan (${formatPrice(price)})? Biaya selisih akan otomatis diakumulasikan ke billing berikutnya.`)
    if (!confirmUpgrade) return

    try {
      const updatedUser = { ...activeUser, plan: newPlanId, price: price, status: 'active' }
      setActiveUser(updatedUser)
      
      // Update global context & db
      localStorage.setItem('saas_current_user', JSON.stringify(updatedUser))
      const allUsers = JSON.parse(localStorage.getItem('saas_users') || '[]')
      const updatedList = allUsers.map(u => u.email.toLowerCase() === activeUser.email.toLowerCase() ? { ...u, plan: newPlanId, price: price, status: 'active' } : u)
      localStorage.setItem('saas_users', JSON.stringify(updatedList))

      // Log new payment record
      const logs = JSON.parse(localStorage.getItem('saas_payments') || '[]')
      const newPayment = {
        id: `PAY-${Date.now().toString().slice(-6)}`,
        email: activeUser.email,
        companyName: activeUser.companyName,
        plan: newPlanId,
        amount: price,
        method: 'UPGRADE_SIM',
        date: new Date().toISOString(),
        status: 'SUCCESS'
      }
      const updatedLogs = [newPayment, ...logs]
      localStorage.setItem('saas_payments', JSON.stringify(updatedLogs))
      setPayments(updatedLogs.filter(p => p.email.toLowerCase() === activeUser.email.toLowerCase()))

      if (onUpdateUser) onUpdateUser(updatedUser)
      alert(`Paket langganan Anda berhasil di-upgrade ke ${newPlanId} Plan!`)
    } catch (err) {
      alert("Gagal melakukan upgrade.")
    }
  }

  const user = activeUser || { companyName: 'CV. Berkah', email: 'user@example.com', plan: 'Professional', status: 'active', billingCycle: 'monthly', price: 299000 }

  const statusColors = {
    active: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400',
    inactive: 'bg-slate-500/10 border-slate-500/20 text-slate-500',
    trial: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
    expired: 'bg-red-500/10 border-red-500/20 text-red-500',
    cancelled: 'bg-amber-500/10 border-amber-500/20 text-amber-500'
  }

  return (
    <div className="space-y-6">
      {/* Overview Plan Card */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="md:col-span-8 card p-6 border-0 bg-gradient-to-br from-slate-900/40 via-slate-900/20 to-slate-950/40 border border-white/5 shadow-xl flex flex-col md:flex-row justify-between gap-6 items-start md:items-center rounded-2xl">
          <div className="space-y-2">
            <span className={`px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider border ${statusColors[user.status] || 'text-slate-400'}`}>
              STATUS: {user.status || 'ACTIVE'}
            </span>
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white mt-1.5">{user.plan || 'Professional'} Plan</h3>
            <p className="text-xs text-gray-400">Pencatatan akuntansi keuangan kelas menengah dengan fungsionalitas komprehensif.</p>
            <div className="flex gap-4 pt-2 text-[11px] text-gray-400">
              <span className="flex items-center gap-1"><Icons.Calendar className="w-3.5 h-3.5" /> Siklus: <strong>{user.billingCycle === 'yearly' ? 'Tahunan' : 'Bulanan'}</strong></span>
              <span className="flex items-center gap-1"><Icons.CreditCard className="w-3.5 h-3.5" /> Biaya: <strong>{formatPrice(user.price)}</strong></span>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            {user.status === 'active' && (
              <button 
                onClick={handleSimulateCancel}
                className="btn-secondary text-xs px-4 py-2.5 hover:text-red-400 border hover:border-red-500/20"
              >
                Batalkan Paket
              </button>
            )}
            
            {user.status === 'cancelled' && (
              <button 
                onClick={() => handleSimulateUpgrade(user.plan || 'Professional', user.price || 299000)}
                className="btn-primary text-xs px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600"
              >
                Re-Aktifkan Paket
              </button>
            )}
          </div>
        </div>

        {/* Floating Billing summary */}
        <div className="md:col-span-4 card p-6 border border-white/5 rounded-2xl space-y-4">
          <h4 className="font-bold text-xs uppercase text-gray-400">Detail Billing Selanjutnya</h4>
          <div className="space-y-2.5 text-xs text-gray-600 dark:text-gray-300">
            <div className="flex justify-between">
              <span>Tanggal Invoice:</span>
              <span className="font-bold">12 Juni 2026</span>
            </div>
            <div className="flex justify-between">
              <span>Metode Pembayaran:</span>
              <span className="font-bold uppercase font-mono">QRIS (GPN)</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-100 dark:border-gray-800 text-gray-900 dark:text-white font-extrabold text-sm">
              <span>Nominal Tagihan:</span>
              <span>{formatPrice(user.price)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Upgrade / Change Plan Cards */}
      <div className="card p-6 border border-white/5 rounded-2xl space-y-5">
        <div>
          <h3 className="font-bold text-sm text-gray-900 dark:text-white">Ganti Paket Langganan</h3>
          <p className="text-xs text-gray-400 mt-1">Upgrade fitur akuntansi Anda kapan saja sesuai kebutuhan operasional.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { id: 'Starter', name: 'Starter Plan', price: 149000, desc: 'Pencatatan keuangan dasar kas masuk & keluar rintisan.' },
            { id: 'Professional', name: 'Professional Plan', price: 299000, desc: 'Laba rugi resmi akuntansi & AI Cash Flow Forecasting.' },
            { id: 'Enterprise', name: 'Enterprise Plan', price: 599000, desc: 'Multi-user tanpa batas, audit trail, & notifikasi WA.' }
          ].map(p => {
            const isCurrent = user.plan === p.id
            return (
              <div key={p.id} className={`p-5 rounded-xl border flex flex-col justify-between ${isCurrent ? 'border-blue-500 bg-blue-500/5' : 'border-gray-100 dark:border-gray-800'}`}>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-xs text-gray-900 dark:text-white">{p.name}</h4>
                    {isCurrent && <span className="bg-blue-600 text-white font-extrabold text-[8px] uppercase px-2 py-0.5 rounded-full">Aktif</span>}
                  </div>
                  <p className="text-[11px] text-gray-400 leading-relaxed">{p.desc}</p>
                  <p className="font-mono font-extrabold text-xs text-blue-500">{formatPrice(p.price)}/bln</p>
                </div>
                {!isCurrent && (
                  <button 
                    onClick={() => handleSimulateUpgrade(p.id, p.price)}
                    className="w-full mt-4 btn-secondary py-2 text-[11px] font-bold"
                  >
                    Ganti ke Paket Ini
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Payment Logs List */}
      <div className="card p-6 border border-white/5 rounded-2xl space-y-4">
        <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
          <Icons.History className="w-4.5 h-4.5 text-gray-400" /> Riwayat Transaksi Billing
        </h3>

        {payments.length === 0 ? (
          <p className="text-xs text-gray-400 italic py-6 text-center">Belum ada transaksi pembayaran.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-gray-400">
              <thead className="bg-gray-50 dark:bg-gray-800/40 text-gray-700 dark:text-gray-300 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-bold">No. Tagihan</th>
                  <th className="px-4 py-3 font-bold">Tanggal</th>
                  <th className="px-4 py-3 font-bold">Paket</th>
                  <th className="px-4 py-3 font-bold">Metode</th>
                  <th className="px-4 py-3 font-bold">Nominal</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-900">
                {payments.map((p, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/10">
                    <td className="px-4 py-3.5 font-bold text-gray-900 dark:text-white font-mono">{p.id}</td>
                    <td className="px-4 py-3.5">{new Date(p.date).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</td>
                    <td className="px-4 py-3.5 font-semibold text-blue-500">{p.plan} Plan</td>
                    <td className="px-4 py-3.5 font-mono text-[10px]">{p.method}</td>
                    <td className="px-4 py-3.5 font-mono font-bold text-gray-900 dark:text-white">{formatPrice(p.amount)}</td>
                    <td className="px-4 py-3.5">
                      <span className="px-2.5 py-1 rounded-full text-[9px] font-bold bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 uppercase">
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
