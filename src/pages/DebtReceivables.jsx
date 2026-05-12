import React, { useState, useEffect } from 'react'
import * as Icons from 'lucide-react'
import { useData } from '../context/DataContext'
import { useCurrency } from '../context/CurrencyContext'

// Self-contained Toast component for pristine UI notifications
function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000)
    return () => clearTimeout(t)
  }, [onClose])
  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4.5 py-3 rounded-2xl shadow-2xl border backdrop-blur-md animate-slide-up
      bg-white/90 dark:bg-gray-900/90 border-gray-100 dark:border-gray-800">
      {type === 'success' ? (
        <Icons.CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 flex-shrink-0 animate-bounce" />
      ) : (
        <Icons.AlertCircle className="w-4.5 h-4.5 text-red-500 flex-shrink-0 animate-shake" />
      )}
      <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">{message}</span>
      <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400">
        <Icons.X className="w-3 h-3" />
      </button>
    </div>
  )
}

export default function DebtReceivables() {
  const { addTransaction } = useData()
  const { formatCurrency, exchangeRate, currencyInfo } = useCurrency()

  const [activeTab, setActiveTab] = useState('receivable') // 'payable' or 'receivable'
  const [debts, setDebts] = useState(() => {
    try {
      const saved = localStorage.getItem('finreport_debts')
      if (saved) {
        const parsed = JSON.parse(saved)
        // Clean out mock records DBT-001, DBT-002, DBT-003 to ensure clean slate
        return parsed.filter(item => !['DBT-001', 'DBT-002', 'DBT-003'].includes(item.id))
      }
    } catch (e) {
      console.error('Failed to load debts:', e)
    }
    return []
  })

  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', amount: '', type: 'receivable', desc: '', dueDate: new Date().toISOString().split('T')[0] })
  const [editingId, setEditingId] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    localStorage.setItem('finreport_debts', JSON.stringify(debts))
  }, [debts])

  const showToast = (message, type = 'success') => setToast({ message, type })

  // Calculations
  const list = debts.filter(d => d.type === activeTab && d.status === 'Unpaid')
  
  const totalPayables = debts.filter(d => d.type === 'payable' && d.status === 'Unpaid').reduce((acc, curr) => acc + curr.amount, 0)
  const totalReceivables = debts.filter(d => d.type === 'receivable' && d.status === 'Unpaid').reduce((acc, curr) => acc + curr.amount, 0)

  // Overdue status mapping helper
  const getDaysDiff = (dateStr) => {
    const target = new Date(dateStr)
    target.setHours(0,0,0,0)
    const today = new Date()
    today.setHours(0,0,0,0)
    return Math.round((target - today) / (1000 * 60 * 60 * 24))
  }

  const getUrgencyBadge = (dueDate) => {
    const diff = getDaysDiff(dueDate)
    if (diff < 0) {
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/20 flex items-center gap-1 animate-pulse">
          <Icons.Clock className="w-3 h-3" /> Lewat {Math.abs(diff)} Hari
        </span>
      )
    } else if (diff === 0) {
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/20 flex items-center gap-1">
          <Icons.Clock className="w-3 h-3" /> Jatuh Tempo Hari Ini
        </span>
      )
    } else if (diff <= 3) {
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50/70 dark:bg-amber-950/20 text-amber-600/90 dark:text-amber-400/90 border border-amber-100/50 dark:border-amber-900/10 flex items-center gap-1">
          <Icons.Clock className="w-3 h-3" /> Sisa {diff} Hari
        </span>
      )
    } else {
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-blue-50/50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border border-blue-100/30 dark:border-blue-900/10 flex items-center gap-1">
          <Icons.Clock className="w-3 h-3" /> Sisa {diff} Hari
        </span>
      )
    }
  }

  // Add/Edit Submissions
  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name || !form.amount || !form.dueDate) {
      showToast('Harap isi semua field wajib!', 'error')
      return
    }

    const usdAmount = parseFloat(form.amount) / exchangeRate

    if (editingId) {
      setDebts(prev => prev.map(d => d.id === editingId ? { ...d, name: form.name, amount: usdAmount, type: form.type, desc: form.desc, dueDate: form.dueDate } : d))
      showToast('Catatan berhasil diperbarui!')
    } else {
      const newDebt = {
        id: `DBT-${Date.now().toString().slice(-4)}`,
        name: form.name,
        amount: usdAmount,
        type: form.type,
        desc: form.desc,
        dueDate: form.dueDate,
        status: 'Unpaid'
      }
      setDebts(prev => [newDebt, ...prev])
      showToast('Catatan utang/piutang baru ditambahkan!')
    }

    setShowModal(false)
    setEditingId(null)
    setForm({ name: '', amount: '', type: activeTab, desc: '', dueDate: new Date().toISOString().split('T')[0] })
  }

  // Trigger edit modal
  const startEdit = (d) => {
    setEditingId(d.id)
    setForm({
      name: d.name,
      amount: Math.round(d.amount * exchangeRate),
      type: d.type,
      desc: d.desc,
      dueDate: d.dueDate
    })
    setShowModal(true)
  }

  // Delete Record
  const deleteDebt = (id) => {
    if (window.confirm('Yakin ingin menghapus catatan tagihan ini?')) {
      setDebts(prev => prev.filter(d => d.id !== id))
      showToast('Catatan tagihan berhasil dihapus!')
    }
  }

  // Mark as Paid (Ledger integration)
  const markAsPaid = (item) => {
    const confirmMsg = item.type === 'receivable'
      ? `Konfirmasi pelunasan piutang sebesar ${formatCurrency(item.amount)} dari "${item.name}"? Uang masuk akan langsung dicatat ke kas.`
      : `Konfirmasi pembayaran utang sebesar ${formatCurrency(item.amount)} ke "${item.name}"? Kas keluar akan langsung dicatat sebagai pengeluaran.`
    
    if (!window.confirm(confirmMsg)) return

    // 1. Register a real cashflow ledger transaction
    addTransaction({
      description: item.type === 'receivable' ? `Pelunasan Piutang: ${item.desc} (${item.name})` : `Pembayaran Utang: ${item.desc} (${item.name})`,
      amount: item.amount, // in base currency (USD)
      category: item.type === 'receivable' ? 'Service Fee' : 'Maintenance', // default sensible categories
      type: item.type === 'receivable' ? 'Income' : 'Expense',
      status: 'Paid',
      date: new Date().toISOString().split('T')[0],
      method: 'Bank Transfer'
    })

    // 2. Mark this debt item as Paid
    setDebts(prev => prev.map(d => d.id === item.id ? { ...d, status: 'Paid' } : d))
    showToast('Pembayaran berhasil diverifikasi & dicatat ke Arus Kas!', 'success')
  }

  return (
    <div className="space-y-5 p-4 lg:p-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-base text-gray-900 dark:text-white">Utang & Piutang Usaha</h2>
          <p className="text-sm text-gray-400 mt-0.5">Kelola sisa piutang dari klien dan utang operasional ke vendor luar</p>
        </div>
        <button 
          onClick={() => { 
            setEditingId(null)
            setForm({ name: '', amount: '', type: activeTab, desc: '', dueDate: new Date().toISOString().split('T')[0] })
            setShowModal(true) 
          }} 
          className="btn-primary text-xs"
        >
          <Icons.Plus className="w-3.5 h-3.5" /> Tambah Catatan Baru
        </button>
      </div>

      {/* Stats Board */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card p-5 flex items-center gap-4 border-l-4 border-l-emerald-500">
          <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center flex-shrink-0">
            <Icons.TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400">Total Piutang Usaha (Receivables)</p>
            <p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">{formatCurrency(totalReceivables)}</p>
            <p className="text-[10px] text-gray-400 mt-1">Uang yang akan masuk dari klien</p>
          </div>
        </div>

        <div className="card p-5 flex items-center gap-4 border-l-4 border-l-red-500">
          <div className="w-11 h-11 rounded-xl bg-red-100 dark:bg-red-900/40 flex items-center justify-center flex-shrink-0">
            <Icons.TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400">Total Utang Usaha (Payables)</p>
            <p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">{formatCurrency(totalPayables)}</p>
            <p className="text-[10px] text-gray-400 mt-1">Tanggung jawab pengeluaran ke vendor</p>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="card p-5 space-y-4">
        {/* Tabs Bar */}
        <div className="flex border-b border-gray-100 dark:border-gray-800">
          <button 
            onClick={() => setActiveTab('receivable')}
            className={`py-3 px-5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'receivable' 
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400' 
                : 'border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
            }`}
          >
            <Icons.Users className="w-4 h-4" /> Piutang Klien ({debts.filter(d => d.type === 'receivable' && d.status === 'Unpaid').length})
          </button>
          <button 
            onClick={() => setActiveTab('payable')}
            className={`py-3 px-5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'payable' 
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400' 
                : 'border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
            }`}
          >
            <Icons.ShieldAlert className="w-4 h-4" /> Utang Vendor ({debts.filter(d => d.type === 'payable' && d.status === 'Unpaid').length})
          </button>
        </div>

        {/* Data List Table */}
        {list.length === 0 ? (
          <div className="text-center py-16">
            <Icons.Briefcase className="w-12 h-12 text-gray-200 dark:text-gray-800 mx-auto mb-3" />
            <p className="text-xs text-gray-400 font-bold">Luar Biasa! Tidak ada tagihan {activeTab === 'payable' ? 'utang' : 'piutang'} aktif saat ini.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Pihak Terkait</th>
                  <th>Deskripsi Tagihan</th>
                  <th>Nominal Tagihan</th>
                  <th>Batas Waktu</th>
                  <th>Urgency</th>
                  <th className="text-right">Tindakan Keuangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {list.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/10">
                    <td>
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                          activeTab === 'payable' ? 'bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400' : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400'
                        }`}>
                          {item.name.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="font-semibold text-gray-900 dark:text-white text-xs">{item.name}</span>
                      </div>
                    </td>
                    <td><span className="text-xs text-gray-600 dark:text-gray-300 font-medium">{item.desc}</span></td>
                    <td className="font-bold text-xs text-gray-900 dark:text-white">{formatCurrency(item.amount)}</td>
                    <td className="text-xs font-mono font-bold text-gray-500">{new Date(item.dueDate).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</td>
                    <td>{getUrgencyBadge(item.dueDate)}</td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button 
                          onClick={() => markAsPaid(item)}
                          className="px-2.5 py-1.5 text-[11px] font-bold rounded-lg transition-all flex items-center gap-1 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/10 hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
                          title="Tandai Lunas"
                        >
                          <Icons.CheckCheck className="w-3.5 h-3.5" /> Lunas
                        </button>
                        <button 
                          onClick={() => startEdit(item)}
                          className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/20 text-gray-400 hover:text-blue-500"
                          title="Edit Catatan"
                        >
                          <Icons.Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => deleteDebt(item.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 text-gray-400 hover:text-red-500"
                          title="Hapus Catatan"
                        >
                          <Icons.Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CRUD Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content max-w-md p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-bold text-base text-gray-900 dark:text-white">{editingId ? 'Edit Catatan Tagihan' : 'Tambah Catatan Tagihan'}</h3>
                <p className="text-xs text-gray-400 mt-0.5">Kelola utang/piutang usaha operasional</p>
              </div>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"><Icons.X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Type Switcher */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <button 
                  type="button" 
                  onClick={() => setForm(p => ({ ...p, type: 'receivable' }))}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${form.type === 'receivable' ? 'bg-white dark:bg-gray-700 text-emerald-600 dark:text-emerald-400 shadow-sm' : 'text-gray-400'}`}
                >
                  Piutang (Kami Terima)
                </button>
                <button 
                  type="button" 
                  onClick={() => setForm(p => ({ ...p, type: 'payable' }))}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${form.type === 'payable' ? 'bg-white dark:bg-gray-700 text-red-600 dark:text-red-400 shadow-sm' : 'text-gray-400'}`}
                >
                  Utang (Kami Bayar)
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Nama Pihak Terkait (Klien / Vendor)</label>
                <input 
                  type="text" 
                  className="input-field text-xs" 
                  value={form.name} 
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))} 
                  placeholder="Contoh: CV. Berkah Makmur" 
                  required 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Jumlah Tagihan ({currencyInfo.code})</label>
                  <input 
                    type="number" 
                    className="input-field text-xs" 
                    value={form.amount} 
                    onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} 
                    placeholder="0" 
                    required 
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Tanggal Jatuh Tempo</label>
                  <input 
                    type="date" 
                    className="input-field text-xs" 
                    value={form.dueDate} 
                    onChange={e => setForm(p => ({ ...p, dueDate: e.target.value }))} 
                    required 
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Keterangan / Tujuan Transaksi</label>
                <textarea 
                  className="input-field text-xs h-20 resize-none py-2" 
                  value={form.desc} 
                  onChange={e => setForm(p => ({ ...p, desc: e.target.value }))} 
                  placeholder="Contoh: Jasa desain kemasan produk baru" 
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Batal</button>
                <button type="submit" className="btn-primary flex-1 justify-center">Simpan Catatan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating UI Toast notifications */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
