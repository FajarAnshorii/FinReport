import React, { useState, useMemo } from 'react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import * as Icons from 'lucide-react'
import ChartCard from '../components/ChartCard'
import DataTable from '../components/DataTable'
import ReportFilter from '../components/ReportFilter'
import ViewModal from '../components/ViewModal'
import ConfirmDialog from '../components/ConfirmDialog'
import ModalForm from '../components/ModalForm'
import { incomeSources, paymentMethods } from '../data/mockData'
import { getStatusColor, exportToCSV, generatePDF } from '../utils/helpers'
import { useData } from '../context/DataContext'
import { useCurrency } from '../context/CurrencyContext'

const isDark = () => document.documentElement.classList.contains('dark')

const INCOME_CATEGORIES = ['Income', 'Sales Revenue', 'Consulting', 'Service Fee', 'Investment', 'Other Income']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const CustomTooltip = ({ active, payload, label }) => {
  const { formatCurrency } = useCurrency()
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl shadow-xl px-4 py-3 text-xs">
        <p className="font-semibold text-gray-800 dark:text-white mb-1">{label}</p>
        {payload.map((p, i) => <p key={i} style={{ color: p.color }} className="font-medium">{p.name}: {formatCurrency(p.value)}</p>)}
      </div>
    )
  }
  return null
}

export default function IncomeReport({ setCurrentPage }) {
  const { transactions, addTransaction, updateTransaction, deleteTransaction } = useData()
  const { formatCurrency, formatShort } = useCurrency()
  const [showModal, setShowModal] = useState(false)
  const [editingTx, setEditingTx] = useState(null)
  const [viewingTx, setViewingTx] = useState(null)
  const [deletingTx, setDeletingTx] = useState(null)
  const [filters, setFilters] = useState({ search: '', dateRange: 'all', category: 'all', status: 'all' })

  // ── Filter income transactions ───────────────────────────────────────────
  const incomeTx = useMemo(() =>
    transactions.filter(t =>
      INCOME_CATEGORIES.includes(t.category) &&
      (filters.search === '' || t.description.toLowerCase().includes(filters.search.toLowerCase()) || t.id.toLowerCase().includes(filters.search)) &&
      (filters.status === 'all' || t.status === filters.status) &&
      (filters.category === 'all' || t.category === filters.category)
    ),
    [transactions, filters]
  )

  const totalIncome = useMemo(() => incomeTx.reduce((sum, t) => sum + t.amount, 0), [incomeTx])

  // ── Monthly chart data from live transactions ────────────────────────────
  const monthlyChartData = useMemo(() => {
    const allIncomeTx = transactions.filter(t => INCOME_CATEGORIES.includes(t.category))
    const map = {}
    MONTHS.forEach(m => { map[m] = { month: m, income: 0 } })
    allIncomeTx.forEach(t => {
      const month = MONTHS[new Date(t.date).getMonth()]
      if (month) map[month].income += t.amount
    })
    return MONTHS.map(m => map[m])
  }, [transactions])

  // Summary computed from all income transactions (unfiltered)
  const allIncomeTx = useMemo(() => transactions.filter(t => INCOME_CATEGORIES.includes(t.category)), [transactions])
  const thisMonthIncome = useMemo(() => {
    const currentMonth = new Date().getMonth()
    return allIncomeTx.filter(t => new Date(t.date).getMonth() === currentMonth).reduce((s, t) => s + t.amount, 0)
  }, [allIncomeTx])
  const thisQuarterIncome = useMemo(() => {
    const currentMonth = new Date().getMonth()
    const quarterStart = Math.floor(currentMonth / 3) * 3
    return allIncomeTx.filter(t => {
      const m = new Date(t.date).getMonth()
      return m >= quarterStart && m < quarterStart + 3
    }).reduce((s, t) => s + t.amount, 0)
  }, [allIncomeTx])
  const ytdIncome = useMemo(() => allIncomeTx.reduce((s, t) => s + t.amount, 0), [allIncomeTx])

  const handleAdd = (data) => addTransaction(data)
  const handleEdit = (data) => { updateTransaction(editingTx.id, data); setEditingTx(null) }
  const handleDelete = () => { deleteTransaction(deletingTx.id); setDeletingTx(null) }

  const handleExportCSV = () => {
    const data = incomeTx.map(t => ({ ID: t.id, Date: t.date, Description: t.description, Category: t.category, Method: t.method, Amount: t.amount, Status: t.status }))
    exportToCSV(data, 'income-report')
  }
  const handleExportPDF = () => {
    const data = incomeTx.map(t => ({ ID: t.id, Date: t.date, Description: t.description, Category: t.category, Method: t.method, Amount: t.amount, Status: t.status }))
    generatePDF(data, 'Income Report')
  }

  const tableColumns = [
    { key: 'id', label: 'ID' },
    { key: 'date', label: 'Date', render: v => {
      const d = new Date(v)
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    }},
    { key: 'description', label: 'Description' },
    { key: 'category', label: 'Category' },
    { key: 'method', label: 'Method' },
    { key: 'amount', label: 'Amount', render: v => <span className="font-semibold text-emerald-600 dark:text-emerald-400">+{formatCurrency(v)}</span> },
    { key: 'status', label: 'Status', render: v => <span className={`badge ${getStatusColor(v)}`}>{v}</span> },
  ]

  return (
    <div className="space-y-5 p-4 lg:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-base text-gray-900 dark:text-white">Income Report</h2>
          <p className="text-sm text-gray-400 mt-0.5">Track and manage all income sources</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={handleExportCSV} className="btn-secondary text-xs"><Icons.FileSpreadsheet className="w-3.5 h-3.5" /> CSV</button>
          <button onClick={handleExportPDF} className="btn-secondary text-xs"><Icons.Printer className="w-3.5 h-3.5" /> Print</button>
          <button onClick={() => { setEditingTx(null); setShowModal(true) }} className="btn-primary text-xs"><Icons.Plus className="w-3.5 h-3.5" /> Add Income</button>
        </div>
      </div>

      {/* Summary — reactive */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Total Income</p>
          <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(ytdIncome)}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">This Month</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white">{formatCurrency(thisMonthIncome)}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">This Quarter</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white">{formatCurrency(thisQuarterIncome)}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">YTD Income</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white">{formatCurrency(ytdIncome)}</p>
        </div>
      </div>

      {/* Charts — reactive */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <ChartCard title="Monthly Income Trend" subtitle="Based on current transactions">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={monthlyChartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark() ? '#1f2937' : '#f1f5f9'} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: isDark() ? '#64748b' : '#94a3b8' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: isDark() ? '#64748b' : '#94a3b8' }} tickLine={false} axisLine={false} tickFormatter={v => formatShort(v)} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="income" name="Income" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: '#10b981' }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Income by Month" subtitle="Bar comparison">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthlyChartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark() ? '#1f2937' : '#f1f5f9'} vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: isDark() ? '#64748b' : '#94a3b8' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: isDark() ? '#64748b' : '#94a3b8' }} tickLine={false} axisLine={false} tickFormatter={v => formatShort(v)} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Table */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
          <h3 className="font-semibold text-sm text-gray-900 dark:text-white">Income Transactions</h3>
          <span className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-full">{incomeTx.length} records</span>
        </div>
        <ReportFilter filters={filters} onFilterChange={setFilters} categories={incomeSources} statuses={['Paid', 'Pending', 'Cancelled']} />
        <div className="mt-4">
          <DataTable
            columns={tableColumns}
            data={incomeTx}
            onView={(row) => setViewingTx(row)}
            onEdit={(row) => { setEditingTx(row); setShowModal(true) }}
            onDelete={(row) => setDeletingTx(row)}
            emptyMessage="No income records found"
          />
        </div>
      </div>

      <ViewModal isOpen={!!viewingTx} onClose={() => setViewingTx(null)} data={viewingTx} type="transaction" />

      <ConfirmDialog
        isOpen={!!deletingTx}
        onClose={() => setDeletingTx(null)}
        onConfirm={handleDelete}
        title="Delete Income Record"
        message={`Are you sure you want to delete "${deletingTx?.description}"? This action cannot be undone.`}
        type="danger"
      />

      <ModalForm
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingTx(null) }}
        onSubmit={editingTx ? handleEdit : handleAdd}
        initialData={editingTx || {}}
        title={editingTx ? 'Edit Income' : 'Add Income'}
        incomeSources={incomeSources}
        paymentMethods={paymentMethods}
      />
    </div>
  )
}