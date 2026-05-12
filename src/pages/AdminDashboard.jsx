import React, { useState, useEffect } from 'react'
import * as Icons from 'lucide-react'

export default function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [logs, setLogs] = useState([])
  const [stats, setStats] = useState({ totalUsers: 0, activeUsers: 0, mrr: 0, revenue: 0 })
  const [selectedProofUser, setSelectedProofUser] = useState(null) // State to store user whose receipt is being verified

  const loadData = () => {
    const savedUsers = JSON.parse(localStorage.getItem('saas_users') || '[]')
    const savedLogs = JSON.parse(localStorage.getItem('saas_payments') || '[]')
    setUsers(savedUsers)
    setLogs(savedLogs)

    // Compute stats
    const totalUsers = savedUsers.length
    const activeUsers = savedUsers.filter(u => u.status === 'active').length
    const mrr = savedUsers.filter(u => u.status === 'active').reduce((sum, u) => {
      const price = u.price || 149000
      const monthlyPrice = u.billingCycle === 'yearly' ? price / 12 : price
      return sum + monthlyPrice
    }, 0)
    
    // Total success payments
    const successLogs = savedLogs.filter(l => l.status === 'SUCCESS')
    const revenue = successLogs.reduce((sum, l) => sum + (l.amount || 0), 0)

    setStats({ totalUsers, activeUsers, mrr, revenue })
  }

  useEffect(() => {
    loadData()
  }, [])

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price || 0)
  }

  // Master update status (Approve / Reject)
  const handleUpdateStatus = (email, newStatus) => {
    try {
      const savedUsers = JSON.parse(localStorage.getItem('saas_users') || '[]')
      const updatedList = savedUsers.map(u => {
        if (u.email.toLowerCase() === email.toLowerCase()) {
          const updated = { ...u, status: newStatus }
          if (newStatus === 'inactive') {
            // If rejected/inactive, remove proofOfPayment to allow retry
            updated.proofOfPayment = null
            updated.proofSubmittedAt = null
          }
          return updated
        }
        return u
      })
      localStorage.setItem('saas_users', JSON.stringify(updatedList))
      
      // Sync current active session if it matches
      const currentUser = JSON.parse(localStorage.getItem('saas_current_user') || '{}')
      if (currentUser.email && currentUser.email.toLowerCase() === email.toLowerCase()) {
        const updatedSession = { ...currentUser, status: newStatus }
        if (newStatus === 'inactive') {
          updatedSession.proofOfPayment = null
          updatedSession.proofSubmittedAt = null
        }
        localStorage.setItem('saas_current_user', JSON.stringify(updatedSession))
      }

      loadData()
      alert(`Status akun ${email} berhasil diubah ke ${newStatus.toUpperCase()}`)
    } catch (err) {
      alert("Gagal memperbarui status.")
    }
  }

  // Handle Approve Receipt Modal action
  const handleApproveReceipt = (userToApprove) => {
    try {
      const cycle = userToApprove.billingCycle || 'monthly'
      const expiry = new Date()
      if (cycle === 'yearly') {
        expiry.setFullYear(expiry.getFullYear() + 1)
      } else {
        expiry.setMonth(expiry.getMonth() + 1)
      }
      const expiresAtStr = expiry.toISOString()

      const savedUsers = JSON.parse(localStorage.getItem('saas_users') || '[]')
      const updatedList = savedUsers.map(u => {
        if (u.email.toLowerCase() === userToApprove.email.toLowerCase()) {
          return { ...u, status: 'active', proofOfPayment: null, expiresAt: expiresAtStr }
        }
        return u
      })
      localStorage.setItem('saas_users', JSON.stringify(updatedList))

      // Sync active session if matching
      const currentUser = JSON.parse(localStorage.getItem('saas_current_user') || '{}')
      if (currentUser.email && currentUser.email.toLowerCase() === userToApprove.email.toLowerCase()) {
        localStorage.setItem('saas_current_user', JSON.stringify({ ...currentUser, status: 'active', proofOfPayment: null, expiresAt: expiresAtStr }))
      }

      // Log invoice payment
      const paymentsLog = JSON.parse(localStorage.getItem('saas_payments') || '[]')
      const newPayment = {
        id: `PAY-${Date.now().toString().slice(-6)}`,
        email: userToApprove.email,
        companyName: userToApprove.companyName,
        plan: userToApprove.plan || 'Professional',
        amount: userToApprove.price || 299000,
        method: 'QRIS_MANUAL',
        date: new Date().toISOString(),
        status: 'SUCCESS'
      }
      
      // Filter out any older pending payment log entries for this user to keep billing logs clean
      const filteredLogs = paymentsLog.filter(l => !(l.email === userToApprove.email && l.status === 'PENDING_VERIFICATION'))
      localStorage.setItem('saas_payments', JSON.stringify([newPayment, ...filteredLogs]))

      setSelectedProofUser(null)
      loadData()
      alert(`🎉 Sukses! Pembayaran QRIS ${userToApprove.companyName} telah disetujui. Akun mereka kini AKTIF!`)
    } catch (err) {
      alert("Gagal menyetujui bukti transfer.")
    }
  }

  // Handle Reject Receipt Modal action
  const handleRejectReceipt = (userToReject) => {
    const reason = window.prompt("Masukkan alasan penolakan bukti transfer (opsional):", "Gambar struk buram / tidak terbaca")
    if (reason === null) return // Canceled prompt

    try {
      const savedUsers = JSON.parse(localStorage.getItem('saas_users') || '[]')
      const updatedList = savedUsers.map(u => {
        if (u.email.toLowerCase() === userToReject.email.toLowerCase()) {
          return { ...u, status: 'inactive', proofOfPayment: null, proofSubmittedAt: null }
        }
        return u
      })
      localStorage.setItem('saas_users', JSON.stringify(updatedList))

      const currentUser = JSON.parse(localStorage.getItem('saas_current_user') || '{}')
      if (currentUser.email && currentUser.email.toLowerCase() === userToReject.email.toLowerCase()) {
        localStorage.setItem('saas_current_user', JSON.stringify({ ...currentUser, status: 'inactive', proofOfPayment: null, proofSubmittedAt: null }))
      }

      // Mark matching pending log logs as FAILED
      const paymentsLog = JSON.parse(localStorage.getItem('saas_payments') || '[]')
      const updatedLogs = paymentsLog.map(l => {
        if (l.email === userToReject.email && l.status === 'PENDING_VERIFICATION') {
          return { ...l, status: 'FAILED' }
        }
        return l
      })
      localStorage.setItem('saas_payments', JSON.stringify(updatedLogs))

      setSelectedProofUser(null)
      loadData()
      alert(`Bukti transfer ${userToReject.companyName} ditolak. Status dikembalikan ke Inactive agar mereka dapat re-upload.`)
    } catch (err) {
      alert("Gagal menolak bukti transfer.")
    }
  }

  const handleUpdatePlan = (email, newPlanId) => {
    try {
      const savedUsers = JSON.parse(localStorage.getItem('saas_users') || '[]')
      const planPrices = { Starter: 149000, Professional: 299000, Enterprise: 599000 }
      const price = planPrices[newPlanId] || 149000

      const updatedList = savedUsers.map(u => {
        if (u.email.toLowerCase() === email.toLowerCase()) {
          return { ...u, plan: newPlanId, price: price }
        }
        return u
      })
      localStorage.setItem('saas_users', JSON.stringify(updatedList))
      
      const currentUser = JSON.parse(localStorage.getItem('saas_current_user') || '{}')
      if (currentUser.email && currentUser.email.toLowerCase() === email.toLowerCase()) {
        localStorage.setItem('saas_current_user', JSON.stringify({ ...currentUser, plan: newPlanId, price: price }))
      }

      loadData()
      alert(`Paket akun ${email} berhasil diubah ke ${newPlanId.toUpperCase()}`)
    } catch (err) {
      alert("Gagal memperbarui paket.")
    }
  }

  const handleDeleteUser = (email) => {
    const confirmDelete = window.confirm(`Apakah Anda yakin ingin menghapus akun ${email}? Tindakan ini bersifat permanen.`)
    if (!confirmDelete) return

    try {
      const savedUsers = JSON.parse(localStorage.getItem('saas_users') || '[]')
      const filtered = savedUsers.filter(u => u.email.toLowerCase() !== email.toLowerCase())
      localStorage.setItem('saas_users', JSON.stringify(filtered))
      loadData()
      alert("Akun berhasil dihapus.")
    } catch (err) {
      alert("Gagal menghapus akun.")
    }
  }

  const statusColors = {
    active: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-400',
    inactive: 'bg-gray-500/10 border-gray-500/25 text-slate-500',
    trial: 'bg-blue-500/10 border-blue-500/25 text-blue-400',
    expired: 'bg-red-500/10 border-red-500/25 text-red-500',
    cancelled: 'bg-amber-500/10 border-amber-500/25 text-amber-500',
    pending_verification: 'bg-amber-500/10 border-amber-500/25 text-amber-600 dark:text-amber-400 font-extrabold animate-pulse'
  }

  // Users waiting for review
  const pendingUsers = users.filter(u => u.status === 'pending_verification')

  return (
    <div className="space-y-6 p-4 lg:p-6">
      {/* Header Banner */}
      <div>
        <h2 className="font-bold text-base text-gray-900 dark:text-white">Admin SaaS Dashboard</h2>
        <p className="text-sm text-gray-400 mt-0.5">Pantau pendapatan platform, daftarkan pelanggan baru, dan verifikasi bukti transfer QRIS manual secara langsung.</p>
      </div>

      {/* Platform Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5 border border-white/5 bg-slate-900/10 rounded-2xl flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center flex-shrink-0">
            <Icons.Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Pelanggan</p>
            <p className="text-base font-extrabold text-gray-900 dark:text-white mt-0.5">{stats.totalUsers}</p>
          </div>
        </div>

        <div className="card p-5 border border-white/5 bg-slate-900/10 rounded-2xl flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center flex-shrink-0">
            <Icons.CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Pelanggan Aktif</p>
            <p className="text-base font-extrabold text-gray-900 dark:text-white mt-0.5">{stats.activeUsers}</p>
          </div>
        </div>

        <div className="card p-5 border border-white/5 bg-slate-900/10 rounded-2xl flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center flex-shrink-0">
            <Icons.BarChart2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">SaaS Est. MRR</p>
            <p className="text-base font-extrabold text-gray-900 dark:text-white mt-0.5 font-mono">{formatPrice(stats.mrr)}</p>
          </div>
        </div>

        <div className="card p-5 border border-white/5 bg-slate-900/10 rounded-2xl flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center flex-shrink-0">
            <Icons.DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Omzet SaaS</p>
            <p className="text-base font-extrabold text-gray-900 dark:text-white mt-0.5 font-mono">{formatPrice(stats.revenue)}</p>
          </div>
        </div>
      </div>

      {/* 📥 SECTION A: NEW INCOMING RECEIPTS VERIFICATION (ALERTS CONTAINER) ── */}
      {pendingUsers.length > 0 && (
        <div className="card p-6 border-2 border-dashed border-amber-500/40 bg-amber-500/[0.02] rounded-3xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Icons.Camera className="w-4.5 h-4.5 animate-bounce" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">Menunggu Verifikasi Pembayaran ({pendingUsers.length})</h3>
              <p className="text-xs text-gray-400 mt-0.5">Segera periksa struk transfer m-banking di bawah ini untuk membuka akses lisensi pelanggan</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingUsers.map((u, index) => (
              <div key={index} className="p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 flex items-center justify-between gap-4 shadow-sm">
                <div>
                  <p className="font-extrabold text-xs text-gray-900 dark:text-white">{u.companyName}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{u.email} · <span className="font-bold text-blue-500">{u.plan}</span></p>
                  <span className="text-[10px] font-mono text-amber-500 block mt-1 font-semibold flex items-center gap-1">
                    <Icons.Clock className="w-3 h-3" /> Diunggah: {u.proofSubmittedAt ? new Date(u.proofSubmittedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : 'Barusan'}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedProofUser(u)}
                  className="px-3 py-2 bg-amber-500 text-white hover:bg-amber-600 rounded-xl font-bold text-[11px] flex items-center gap-1.5 shadow-md shadow-amber-500/10 transition-all"
                >
                  <Icons.Eye className="w-3.5 h-3.5" /> Periksa Struk
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* User Management Table */}
      <div className="card p-6 border border-white/5 rounded-2xl space-y-4">
        <h3 className="font-semibold text-sm text-gray-900 dark:text-white flex items-center gap-2">
          <Icons.ShieldAlert className="w-4.5 h-4.5 text-blue-500" /> Daftar Pelanggan SaaS & Kontrol Paket
        </h3>

        {users.length === 0 ? (
          <p className="text-xs text-gray-400 italic py-12 text-center">Belum ada pelanggan SaaS terdaftar di platform.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-gray-400">
              <thead className="bg-gray-50 dark:bg-gray-800/40 text-gray-700 dark:text-gray-300 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-bold">Nama Perusahaan</th>
                  <th className="px-4 py-3 font-bold">Admin Email</th>
                  <th className="px-4 py-3 font-bold">Paket Berlangganan</th>
                  <th className="px-4 py-3 font-bold">Metode Billing</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold text-center">Aksi Manajemen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-900">
                {users.map((u, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/10 text-gray-700 dark:text-gray-300">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-gray-950 dark:text-white">{u.companyName}</p>
                      <span className="text-[10px] text-gray-400">{u.staffName} · {u.role}</span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs">{u.email}</td>
                    <td className="px-4 py-3.5">
                      <select 
                        value={u.plan} 
                        onChange={e => handleUpdatePlan(u.email, e.target.value)}
                        className="bg-transparent border border-gray-100 dark:border-gray-800 dark:bg-gray-900 px-2 py-1.5 rounded-lg text-xs outline-none"
                      >
                        <option value="Starter">Starter Plan</option>
                        <option value="Professional">Professional Plan</option>
                        <option value="Enterprise">Enterprise Plan</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="uppercase tracking-wider font-semibold">{u.billingCycle}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase border ${statusColors[u.status]}`}>
                        {u.status === 'pending_verification' ? 'PENDING VERIFY' : u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 flex items-center justify-center gap-2">
                      {/* Special inspect receipt button if user is in verification state */}
                      {u.status === 'pending_verification' ? (
                        <button 
                          onClick={() => setSelectedProofUser(u)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500 text-white font-bold text-[10px] hover:bg-amber-600 transition-all shadow-md shadow-amber-500/10 flex items-center gap-1 animate-pulse"
                        >
                          <Icons.Camera className="w-3 h-3" /> Verifikasi Struk
                        </button>
                      ) : (
                        <select 
                          value={u.status} 
                          onChange={e => handleUpdateStatus(u.email, e.target.value)}
                          className="bg-transparent border border-gray-100 dark:border-gray-800 dark:bg-gray-900 px-2.5 py-1.5 rounded-lg text-xs outline-none text-blue-500 font-bold"
                        >
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                          <option value="expired">Expired</option>
                          <option value="cancelled">Cancelled</option>
                          <option value="trial">Trial</option>
                        </select>
                      )}
                      
                      <button 
                        onClick={() => handleDeleteUser(u.email)}
                        className="p-2 rounded-lg hover:bg-red-500/10 text-red-500 transition-colors"
                        title="Hapus Akun Pelanggan"
                      >
                        <Icons.Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Transaction billing log logs inside admin panel */}
      <div className="card p-6 border border-white/5 rounded-2xl space-y-4">
        <h3 className="font-semibold text-sm text-gray-900 dark:text-white flex items-center gap-2">
          <Icons.DollarSign className="w-4.5 h-4.5 text-emerald-500" /> Log Transaksi Pembayaran Global (Platform)
        </h3>

        {logs.length === 0 ? (
          <p className="text-xs text-gray-400 italic py-6 text-center">Belum ada transaksi pembayaran yang tercatat.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-gray-400">
              <thead className="bg-gray-50 dark:bg-gray-800/40 text-gray-700 dark:text-gray-300 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-bold">Invoice No.</th>
                  <th className="px-4 py-3 font-bold">Perusahaan</th>
                  <th className="px-4 py-3 font-bold">Email</th>
                  <th className="px-4 py-3 font-bold">Paket</th>
                  <th className="px-4 py-3 font-bold">Metode</th>
                  <th className="px-4 py-3 font-bold">Waktu</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-900">
                {logs.map((l, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/10 text-gray-700 dark:text-gray-300">
                    <td className="px-4 py-3.5 font-bold text-gray-900 dark:text-white font-mono">{l.id}</td>
                    <td className="px-4 py-3.5 font-semibold">{l.companyName}</td>
                    <td className="px-4 py-3.5 font-mono">{l.email}</td>
                    <td className="px-4 py-3.5 font-bold text-blue-500">{l.plan}</td>
                    <td className="px-4 py-3.5 font-mono text-[10px]">{l.method}</td>
                    <td className="px-4 py-3.5">{new Date(l.date).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                    <td className="px-4 py-3.5">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${l.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-500' : l.status === 'FAILED' ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500 animate-pulse'}`}>
                        {l.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold text-gray-950 dark:text-white">{formatPrice(l.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 🖼️ INTERACTIVE RECEIPT VERIFICATION LIGHTBOX MODAL ── */}
      {selectedProofUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-800 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50 dark:bg-gray-900">
              <div>
                <h3 className="font-extrabold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                  <Icons.Camera className="w-4.5 h-4.5 text-amber-500" /> Verifikasi Struk Bukti Transfer
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5">Periksa data pengirim dan nominal transfer di bawah</p>
              </div>
              <button 
                onClick={() => setSelectedProofUser(null)}
                className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors"
              >
                <Icons.X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Modal Body (Scrollable container) */}
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Receipt Image Panel */}
              <div className="md:col-span-7 space-y-2 flex flex-col justify-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Gambar Struk Pembayaran</p>
                <div className="bg-gray-950 border border-gray-200 dark:border-gray-800 p-2 rounded-2xl flex items-center justify-center overflow-hidden min-h-[300px] select-none shadow-inner">
                  {selectedProofUser.proofOfPayment ? (
                    <img 
                      src={selectedProofUser.proofOfPayment} 
                      alt="Struk Transfer Pembeli" 
                      className="max-h-[320px] object-contain rounded-lg"
                    />
                  ) : (
                    <div className="text-center py-12 space-y-1 text-gray-500">
                      <Icons.AlertCircle className="w-8 h-8 mx-auto text-amber-500" />
                      <p className="text-xs font-semibold">Tidak ada berkas bukti transfer terlampir.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Account Details & Action Buttons Panel */}
              <div className="md:col-span-5 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Informasi Tagihan Pelanggan</p>
                  
                  <div className="space-y-2.5 text-xs">
                    <div className="bg-gray-50 dark:bg-gray-800/40 p-3 rounded-xl border border-gray-100 dark:border-gray-800/40">
                      <span className="text-[10px] text-gray-400 block font-semibold uppercase">Nama Perusahaan</span>
                      <span className="font-extrabold text-gray-900 dark:text-white mt-0.5 block">{selectedProofUser.companyName}</span>
                    </div>

                    <div className="bg-gray-50 dark:bg-gray-800/40 p-3 rounded-xl border border-gray-100 dark:border-gray-800/40">
                      <span className="text-[10px] text-gray-400 block font-semibold uppercase">Plan & Nominal Tagihan</span>
                      <span className="font-extrabold text-blue-600 dark:text-blue-400 mt-0.5 block">
                        {selectedProofUser.plan} Plan — <span className="font-mono">{formatPrice(selectedProofUser.price)}</span>
                      </span>
                    </div>

                    <div className="bg-gray-50 dark:bg-gray-800/40 p-3 rounded-xl border border-gray-100 dark:border-gray-800/40">
                      <span className="text-[10px] text-gray-400 block font-semibold uppercase">Admin Pendaftar</span>
                      <span className="font-bold text-gray-800 dark:text-gray-200 mt-0.5 block truncate">{selectedProofUser.staffName} ({selectedProofUser.email})</span>
                    </div>
                  </div>
                </div>

                {/* Confirm / Reject Buttons Actions */}
                <div className="space-y-2.5 pt-4 border-t border-gray-100 dark:border-gray-800">
                  <button
                    onClick={() => handleApproveReceipt(selectedProofUser)}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Icons.Check className="w-4 h-4 text-white" /> Setujui & Aktifkan Lisensi
                  </button>

                  <button
                    onClick={() => handleRejectReceipt(selectedProofUser)}
                    className="w-full py-3 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs rounded-xl border border-red-200 flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Icons.AlertTriangle className="w-4 h-4 text-red-500" /> Tolak Bukti Transfer
                  </button>

                  <button
                    onClick={() => setSelectedProofUser(null)}
                    className="w-full py-2.5 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-300 font-bold text-xs rounded-xl transition-all text-center"
                  >
                    Kembali
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  )
}
