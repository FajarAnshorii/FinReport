import React, { useState, useEffect } from 'react'
import * as Icons from 'lucide-react'
import { useData } from '../context/DataContext'
import { useCurrency } from '../context/CurrencyContext'
import { useActivity } from '../context/ActivityContext'

function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000)
    return () => clearTimeout(t)
  }, [onClose])
  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4.5 py-3 rounded-2xl shadow-2xl border backdrop-blur-md animate-slide-up
      bg-white/90 dark:bg-gray-900/90 border-gray-100 dark:border-gray-800">
      {type === 'success' ? (
        <Icons.CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 flex-shrink-0" />
      ) : (
        <Icons.AlertCircle className="w-4.5 h-4.5 text-red-500 flex-shrink-0" />
      )}
      <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">{message}</span>
      <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400">
        <Icons.X className="w-3 h-3" />
      </button>
    </div>
  )
}

export default function Reimbursements() {
  const { reimbursements, addReimbursement, updateReimbursement, deleteReimbursement, addTransaction } = useData()
  const { formatCurrency, exchangeRate, currencyInfo } = useCurrency()
  const { logActivity } = useActivity()

  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ staffName: '', amount: '', category: 'Supplies', desc: '', status: 'Pending' })
  const [toast, setToast] = useState(null)

  const showToast = (message, type = 'success') => setToast({ message, type })

  // Stats Calculations
  const stats = React.useMemo(() => {
    const total = reimbursements.reduce((acc, curr) => acc + curr.amount, 0)
    const pending = reimbursements.filter(r => r.status === 'Pending').reduce((acc, curr) => acc + curr.amount, 0)
    const approved = reimbursements.filter(r => r.status === 'Approved' || r.status === 'Paid').reduce((acc, curr) => acc + curr.amount, 0)
    
    const countPending = reimbursements.filter(r => r.status === 'Pending').length
    const countApproved = reimbursements.filter(r => r.status === 'Approved').length
    const countPaid = reimbursements.filter(r => r.status === 'Paid').length

    return { total, pending, approved, countPending, countApproved, countPaid }
  }, [reimbursements])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.staffName || !form.amount || !form.desc) {
      showToast('Harap lengkapi seluruh kolom wajib!', 'error')
      return
    }

    const usdAmount = parseFloat(form.amount) / exchangeRate

    addReimbursement({
      staffName: form.staffName,
      amount: usdAmount,
      category: form.category,
      desc: form.desc,
      status: 'Pending'
    })

    logActivity('REIMBURSE_CLAIM', `Pengajuan reimburse baru oleh ${form.staffName} sebesar ${formatCurrency(usdAmount)}`)
    showToast('Pengajuan klaim reimburse berhasil dikirim!')
    setShowModal(false)
    setForm({ staffName: '', amount: '', category: 'Supplies', desc: '', status: 'Pending' })
  }

  const handleApprove = (item) => {
    updateReimbursement(item.id, { status: 'Approved' })
    logActivity('REIMBURSE_STATUS', `Menyetujui pengajuan reimburse ${item.id} milik ${item.staffName}`)
    showToast('Klaim reimburse disetujui Admin!')
  }

  const handleReject = (item) => {
    updateReimbursement(item.id, { status: 'Rejected' })
    logActivity('REIMBURSE_STATUS', `Menolak pengajuan reimburse ${item.id} milik ${item.staffName}`)
    showToast('Klaim reimburse ditolak.', 'error')
  }

  const handleDisburse = (item) => {
    const confirmMsg = `Konfirmasi pencairan kas keluar sebesar ${formatCurrency(item.amount)} untuk reimbursment "${item.staffName}"?`
    if (!window.confirm(confirmMsg)) return

    // 1. Register a real cashflow ledger transaction
    addTransaction({
      description: `Reimburse: ${item.desc} (Staf: ${item.staffName})`,
      amount: item.amount, // base currency (USD)
      category: item.category,
      type: 'Expense',
      status: 'Paid',
      date: new Date().toISOString().split('T')[0],
      method: 'Cash'
    })

    // 2. Mark this reimbursement item as Paid
    updateReimbursement(item.id, { status: 'Paid' })
    logActivity('TRANSACTION_ADD', `Mencairkan dana reimburse ${item.id} sebesar ${formatCurrency(item.amount)} ke buku kas utama`)
    showToast('Dana berhasil dicairkan & terdaftar di Laporan Arus Kas!', 'success')
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/20">
            Menunggu Persetujuan
          </span>
        )
      case 'Approved':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/20">
            Disetujui Admin
          </span>
        )
      case 'Paid':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/20">
            Lunas / Dicairkan
          </span>
        )
      case 'Rejected':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/20">
            Ditolak Admin
          </span>
        )
      default:
        return null
    }
  }

  return (
    <div className="space-y-5 p-4 lg:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-base text-gray-900 dark:text-white">Kas Kecil & Pengembalian Dana (Reimbursement)</h2>
          <p className="text-sm text-gray-400 mt-0.5">Kelola klaim pengeluaran kas kecil operasional staf operasional lapangan</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary text-xs">
          <Icons.Plus className="w-3.5 h-3.5" /> Ajukan Klaim Reimburse
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-5 border-l-4 border-l-amber-500">
          <p className="text-xs font-semibold text-gray-400">Total Klaim Menunggu (Pending)</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white mt-1">{formatCurrency(stats.pending)}</p>
          <p className="text-[10px] text-gray-400 mt-1">{stats.countPending} pengajuan menunggu peninjauan</p>
        </div>
        <div className="card p-5 border-l-4 border-l-blue-500">
          <p className="text-xs font-semibold text-gray-400">Disetujui & Siap Dicairkan</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white mt-1">
            {formatCurrency(reimbursements.filter(r => r.status === 'Approved').reduce((acc, curr) => acc + curr.amount, 0))}
          </p>
          <p className="text-[10px] text-gray-400 mt-1">{stats.countApproved} klaim menunggu pencairan kas</p>
        </div>
        <div className="card p-5 border-l-4 border-l-emerald-500">
          <p className="text-xs font-semibold text-gray-400">Total Berhasil Dicairkan</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white mt-1">
            {formatCurrency(reimbursements.filter(r => r.status === 'Paid').reduce((acc, curr) => acc + curr.amount, 0))}
          </p>
          <p className="text-[10px] text-gray-400 mt-1">{stats.countPaid} klaim selesai ditransfer ke buku kas</p>
        </div>
      </div>

      {/* Table Container */}
      <div className="card p-6">
        <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-4">Daftar Pengajuan Reimbursement</h3>

        {reimbursements.length === 0 ? (
          <div className="text-center py-16">
            <Icons.Layers className="w-12 h-12 text-gray-200 dark:text-gray-800 mx-auto mb-3 animate-pulse" />
            <p className="text-xs text-gray-400 font-bold">Belum ada pengajuan klaim reimburse saat ini.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Staf Pengaju</th>
                  <th>Deskripsi Klaim</th>
                  <th>Kategori Pengeluaran</th>
                  <th>Nominal Klaim</th>
                  <th>Status</th>
                  <th className="text-right">Tindakan Keuangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {reimbursements.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/10">
                    <td className="text-xs text-gray-500 font-mono font-bold whitespace-nowrap">{new Date(item.createdAt).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</td>
                    <td>
                      <span className="font-semibold text-gray-900 dark:text-white text-xs">{item.staffName}</span>
                    </td>
                    <td><span className="text-xs text-gray-600 dark:text-gray-300 font-semibold">{item.desc}</span></td>
                    <td>
                      <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-[10px] font-bold rounded-lg text-gray-600 dark:text-gray-300">
                        {item.category}
                      </span>
                    </td>
                    <td className="font-bold text-xs text-gray-900 dark:text-white">{formatCurrency(item.amount)}</td>
                    <td>{getStatusBadge(item.status)}</td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {item.status === 'Pending' && (
                          <>
                            <button 
                              onClick={() => handleApprove(item)}
                              className="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 border border-blue-100 dark:border-blue-900/10 hover:bg-blue-100"
                            >
                              Setujui
                            </button>
                            <button 
                              onClick={() => handleReject(item)}
                              className="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400 border border-red-100 dark:border-red-900/10 hover:bg-red-100"
                            >
                              Tolak
                            </button>
                          </>
                        )}
                        {item.status === 'Approved' && (
                          <button 
                            onClick={() => handleDisburse(item)}
                            className="px-2.5 py-1.5 text-[11px] font-extrabold rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/10 hover:bg-emerald-100 flex items-center gap-1 animate-pulse"
                          >
                            <Icons.Banknote className="w-3.5 h-3.5" /> Cairkan Kas
                          </button>
                        )}
                        {(item.status === 'Paid' || item.status === 'Rejected') && (
                          <span className="text-xs text-gray-400 font-bold italic">Selesai</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content max-w-md p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-bold text-base text-gray-900 dark:text-white">Ajukan Reimbursement</h3>
                <p className="text-xs text-gray-400 mt-0.5">Pengembalian dana kas kecil operasional</p>
              </div>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400">
                <Icons.X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Nama Staf Pengaju</label>
                <input 
                  type="text" 
                  className="input-field text-xs" 
                  placeholder="Contoh: Rima Amalia" 
                  value={form.staffName}
                  onChange={e => setForm(p => ({ ...p, staffName: e.target.value }))}
                  required 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Nominal ({currencyInfo.code})</label>
                  <input 
                    type="number" 
                    className="input-field text-xs" 
                    placeholder="0" 
                    value={form.amount}
                    onChange={e => setForm(p => ({ ...p, amount: e.target.value }))}
                    required 
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Kategori Rekening</label>
                  <select 
                    className="input-field text-xs"
                    value={form.category}
                    onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                  >
                    <option value="Supplies">Supplies (Alat Kantor)</option>
                    <option value="Utilities">Utilities (Listrik/Air)</option>
                    <option value="Maintenance">Maintenance (Pemeliharaan)</option>
                    <option value="Marketing">Marketing (Promosi)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Keterangan Pengeluaran</label>
                <textarea 
                  className="input-field text-xs h-20 resize-none py-2" 
                  placeholder="Contoh: Pembelian tinta printer Epson dan kertas A4 2 rim" 
                  value={form.desc}
                  onChange={e => setForm(p => ({ ...p, desc: e.target.value }))}
                  required 
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Batal</button>
                <button type="submit" className="btn-primary flex-1 justify-center">Kirim Pengajuan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
