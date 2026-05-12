import React, { useState, useMemo } from 'react'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import * as Icons from 'lucide-react'
import ChartCard from '../components/ChartCard'
import DataTable from '../components/DataTable'
import ReportFilter from '../components/ReportFilter'
import ViewModal from '../components/ViewModal'
import ConfirmDialog from '../components/ConfirmDialog'
import ModalForm from '../components/ModalForm'
import { incomeSources, expenseCategoriesList, paymentMethods } from '../data/mockData'
import { getStatusColor, exportToCSV, generatePDF } from '../utils/helpers'
import { useData } from '../context/DataContext'
import { useCurrency } from '../context/CurrencyContext'

const isDark = () => document.documentElement.classList.contains('dark')

const INCOME_CATEGORIES = ['Income', 'Sales Revenue', 'Consulting', 'Service Fee', 'Investment', 'Other Income']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const PIE_COLORS = ['#3b82f6', '#06b6d4', '#ef4444', '#8b5cf6', '#f59e0b', '#6b7280']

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

export default function ExpenseReport({ setCurrentPage }) {
  const { transactions, addTransaction, updateTransaction, deleteTransaction } = useData()
  const { formatCurrency, formatShort } = useCurrency()
  const [showModal, setShowModal] = useState(false)
  const [editingTx, setEditingTx] = useState(null)
  const [viewingTx, setViewingTx] = useState(null)
  const [deletingTx, setDeletingTx] = useState(null)
  const [filters, setFilters] = useState({ search: '', dateRange: 'all', category: 'all', status: 'all' })

  // ── All expense transactions (unfiltered) ────────────────────────────────
  const allExpenseTx = useMemo(() =>
    transactions.filter(t => !INCOME_CATEGORIES.includes(t.category)),
    [transactions]
  )

  // ── Filtered expense transactions (for table) ────────────────────────────
  const expenseTx = useMemo(() =>
    allExpenseTx.filter(t =>
      (filters.search === '' || t.description.toLowerCase().includes(filters.search.toLowerCase()) || t.id.toLowerCase().includes(filters.search)) &&
      (filters.status === 'all' || t.status === filters.status) &&
      (filters.category === 'all' || t.category === filters.category)
    ),
    [allExpenseTx, filters]
  )

  const totalExpenses = useMemo(() => allExpenseTx.reduce((sum, t) => sum + t.amount, 0), [allExpenseTx])

  // ── Monthly expense chart from live data ─────────────────────────────────
  const monthlyChartData = useMemo(() => {
    const map = {}
    MONTHS.forEach(m => { map[m] = { month: m, expenses: 0 } })
    allExpenseTx.forEach(t => {
      const month = MONTHS[new Date(t.date).getMonth()]
      if (month) map[month].expenses += t.amount
    })
    return MONTHS.map(m => map[m])
  }, [allExpenseTx])

  // ── Pie chart — dynamic category breakdown ────────────────────────────────
  const pieData = useMemo(() => {
    const total = allExpenseTx.reduce((s, t) => s + t.amount, 0)
    const catMap = {}
    allExpenseTx.forEach(t => {
      catMap[t.category] = (catMap[t.category] || 0) + t.amount
    })
    const cats = Object.entries(catMap).sort((a, b) => b[1] - a[1]).slice(0, 5)
    const topTotal = cats.reduce((s, [, v]) => s + v, 0)
    const otherTotal = total - topTotal
    const result = cats.map(([name, value], i) => ({
      name,
      value: total > 0 ? Math.round((value / total) * 100) : 0,
      color: PIE_COLORS[i],
    }))
    if (otherTotal > 0 && total > 0) {
      result.push({ name: 'Other', value: Math.round((otherTotal / total) * 100), color: PIE_COLORS[5] })
    }
    return result
  }, [allExpenseTx])

  // ── Summary values ────────────────────────────────────────────────────────
  const thisMonthExpenses = useMemo(() => {
    const currentMonth = new Date().getMonth()
    return allExpenseTx.filter(t => new Date(t.date).getMonth() === currentMonth).reduce((s, t) => s + t.amount, 0)
  }, [allExpenseTx])

  const avgDaily = useMemo(() => Math.round(totalExpenses / 30), [totalExpenses])

  const handleAdd = (data) => addTransaction(data)
  const handleEdit = (data) => { updateTransaction(editingTx.id, data); setEditingTx(null) }
  const handleDelete = () => { deleteTransaction(deletingTx.id); setDeletingTx(null) }

  const handleExportCSV = () => {
    const data = expenseTx.map(t => ({ ID: t.id, Date: t.date, Description: t.description, Category: t.category, Method: t.method, Amount: t.amount, Status: t.status }))
    exportToCSV(data, 'expense-report')
  }
  const handleExportPDF = () => {
    const data = expenseTx.map(t => ({ ID: t.id, Date: t.date, Description: t.description, Category: t.category, Method: t.method, Amount: t.amount, Status: t.status }))
    generatePDF(data, 'Expense Report')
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
    { key: 'amount', label: 'Amount', render: v => <span className="font-semibold text-red-600 dark:text-red-400">-{formatCurrency(v)}</span> },
    { key: 'status', label: 'Status', render: v => <span className={`badge ${getStatusColor(v)}`}>{v}</span> },
  ]

  return (
    <div className="space-y-5 p-4 lg:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-base text-gray-900 dark:text-white">Expense Report</h2>
          <p className="text-sm text-gray-400 mt-0.5">Monitor and control your expenses</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={handleExportCSV} className="btn-secondary text-xs"><Icons.FileSpreadsheet className="w-3.5 h-3.5" /> CSV</button>
          <button onClick={handleExportPDF} className="btn-secondary text-xs"><Icons.Printer className="w-3.5 h-3.5" /> Print</button>
          <button onClick={() => { setEditingTx(null); setShowModal(true) }} className="btn-danger text-xs"><Icons.MinusCircle className="w-3.5 h-3.5" /> Add Expense</button>
        </div>
      </div>

      {/* Summary — reactive */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Total Expenses</p>
          <p className="text-xl font-bold text-red-600 dark:text-red-400">{formatCurrency(totalExpenses)}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">This Month</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white">{formatCurrency(thisMonthExpenses)}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Avg. Daily</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white">{formatCurrency(avgDaily)}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">YTD Expenses</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalExpenses)}</p>
        </div>
      </div>

      {/* Charts — reactive */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <ChartCard title="Monthly Expense Trend" subtitle="Based on current transactions">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={monthlyChartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark() ? '#1f2937' : '#f1f5f9'} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: isDark() ? '#64748b' : '#94a3b8' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: isDark() ? '#64748b' : '#94a3b8' }} tickLine={false} axisLine={false} tickFormatter={v => formatShort(v)} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="expenses" name="Expenses" stroke="#ef4444" strokeWidth={2.5} dot={{ r: 4, fill: '#ef4444' }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Expense by Category" subtitle="Dynamic distribution (%)">
          {pieData.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={v => `${v}%`} contentStyle={{ background: isDark() ? '#1f2937' : '#fff', border: 'none', borderRadius: 12, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {pieData.map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: item.color }} />
                    <span className="text-xs text-gray-600 dark:text-gray-400">{item.name}</span>
                    <span className="text-xs font-semibold text-gray-800 dark:text-gray-200 ml-auto">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[220px] text-gray-400 text-sm">No expense data</div>
          )}
        </ChartCard>
      </div>

      {/* Table */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
          <h3 className="font-semibold text-sm text-gray-900 dark:text-white">Expense Transactions</h3>
          <span className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-full">{expenseTx.length} records</span>
        </div>
        <ReportFilter filters={filters} onFilterChange={setFilters} categories={expenseCategoriesList} statuses={['Paid', 'Pending', 'Cancelled']} />
        <div className="mt-4">
          <DataTable
            columns={tableColumns}
            data={expenseTx}
            onView={(row) => setViewingTx(row)}
            onEdit={(row) => { setEditingTx(row); setShowModal(true) }}
            onDelete={(row) => setDeletingTx(row)}
            emptyMessage="No expense records found"
          />
        </div>
      </div>

      <ViewModal isOpen={!!viewingTx} onClose={() => setViewingTx(null)} data={viewingTx} type="transaction" />

      <ConfirmDialog
        isOpen={!!deletingTx}
        onClose={() => setDeletingTx(null)}
        onConfirm={handleDelete}
        title="Delete Expense Record"
        message={`Are you sure you want to delete "${deletingTx?.description}"? This action cannot be undone.`}
        type="danger"
      />

      <ModalForm
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingTx(null) }}
        onSubmit={editingTx ? handleEdit : handleAdd}
        initialData={editingTx || {}}
        title={editingTx ? 'Edit Expense' : 'Add Expense'}
        categories={expenseCategoriesList}
        paymentMethods={paymentMethods}
      />
    </div>
  )
}