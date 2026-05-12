import React, { useState, useMemo } from 'react'
import * as Icons from 'lucide-react'
import { useActivity } from '../context/ActivityContext'

export default function AuditLog() {
  const { activities, clearLogs } = useActivity()
  const [search, setSearch] = useState('')

  const stats = useMemo(() => {
    const total = activities.length
    const logins = activities.filter(a => a.action.includes('LOGIN')).length
    const transactions = activities.filter(a => a.action.includes('TRANSACTION') || a.action.includes('DEBT')).length
    const configs = total - logins - transactions
    return { total, logins, transactions, configs }
  }, [activities])

  const filtered = useMemo(() => {
    return activities.filter(a => {
      const term = search.toLowerCase()
      return (
        a.details.toLowerCase().includes(term) ||
        a.action.toLowerCase().includes(term) ||
        a.user.toLowerCase().includes(term) ||
        a.ip.includes(term)
      )
    })
  }, [activities, search])

  const getActionStyle = (action) => {
    switch (action) {
      case 'LOGIN_SUCCESS':
        return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/10'
      case 'BUDGET_UPDATE':
      case 'CATEGORY_ADD':
        return 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/10'
      case 'TRANSACTION_ADD':
      case 'TRANSACTION_DELETE':
        return 'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 border-blue-100 dark:border-blue-900/10'
      case 'REIMBURSE_CLAIM':
      case 'REIMBURSE_STATUS':
        return 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 border-amber-100 dark:border-amber-900/10'
      case 'DEBT_VERIFIED':
      case 'DEBT_ADD':
        return 'bg-purple-50 text-purple-600 dark:bg-purple-950/30 dark:text-purple-400 border-purple-100 dark:border-purple-900/10'
      default:
        return 'bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border-gray-100'
    }
  }

  const formatLogDate = (isoStr) => {
    const d = new Date(isoStr)
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  const exportCSV = () => {
    const headers = ['ID', 'Waktu', 'Kategori', 'Detail Aksi', 'Staf Operator', 'Alamat IP']
    const rows = filtered.map(a => [
      a.id,
      formatLogDate(a.timestamp),
      a.action,
      `"${a.details.replace(/"/g, '""')}"`,
      a.user,
      a.ip
    ])

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", `audit_log_financial_${Date.now()}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleClear = () => {
    if (window.confirm('Apakah Anda yakin ingin menghapus semua catatan log aktivitas demi keamanan? Tindakan ini tidak dapat dibatalkan.')) {
      clearLogs()
    }
  }

  return (
    <div className="space-y-5 p-4 lg:p-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-base text-gray-900 dark:text-white">Audit Log Aktivitas Keuangan</h2>
          <p className="text-sm text-gray-400 mt-0.5">Catatan riwayat otentik sistem, log login, perubahan anggaran, dan transaksi</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={exportCSV} className="btn-secondary text-xs">
            <Icons.FileSpreadsheet className="w-3.5 h-3.5" /> Ekspor CSV
          </button>
          <button onClick={handleClear} className="btn-secondary text-xs hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-600">
            <Icons.Trash2 className="w-3.5 h-3.5" /> Bersihkan Log
          </button>
        </div>
      </div>

      {/* Stats Board */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Riwayat Log</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white mt-1">{stats.total}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Otentikasi Login</p>
          <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{stats.logins}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Aktivitas Ledger</p>
          <p className="text-xl font-bold text-blue-600 dark:text-blue-400 mt-1">{stats.transactions}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Aksi Konfigurasi</p>
          <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">{stats.configs}</p>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div>
            <h3 className="font-semibold text-sm text-gray-900 dark:text-white">Linimasa Log Aktivitas</h3>
            <p className="text-xs text-gray-400 mt-0.5">Urutan kronologis aktivitas akunting dan operasional staff</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Icons.Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input 
              type="text" 
              className="input-field text-xs pl-9 py-2" 
              placeholder="Cari log atau operator..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <Icons.ShieldAlert className="w-12 h-12 text-gray-200 dark:text-gray-800 mx-auto mb-3" />
            <p className="text-xs text-gray-400 font-bold">Tidak ada riwayat aktivitas yang cocok dengan pencarian Anda.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID Log</th>
                  <th>Waktu Kejadian</th>
                  <th>Kategori Aksi</th>
                  <th>Deskripsi Aktivitas</th>
                  <th>Staf Operator</th>
                  <th className="text-right">Alamat IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filtered.map(log => (
                  <tr key={log.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/10">
                    <td className="font-mono text-xs font-semibold text-gray-400">#{log.id}</td>
                    <td className="text-xs text-gray-500 font-medium whitespace-nowrap">{formatLogDate(log.timestamp)}</td>
                    <td>
                      <span className={`px-2 py-0.5 rounded-lg text-[9px] font-extrabold uppercase border ${getActionStyle(log.action)}`}>
                        {log.action.replace('_', ' ')}
                      </span>
                    </td>
                    <td><p className="text-xs font-semibold text-gray-700 dark:text-gray-300 max-w-sm truncate" title={log.details}>{log.details}</p></td>
                    <td><span className="text-xs text-gray-600 dark:text-gray-400 font-bold">{log.user}</span></td>
                    <td className="text-right">
                      <span className="font-mono text-[10px] font-bold text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-lg">
                        {log.ip}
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
