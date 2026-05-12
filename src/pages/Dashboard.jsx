import React, { useState, useMemo } from 'react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import * as Icons from 'lucide-react'
import StatCard from '../components/StatCard'
import ChartCard from '../components/ChartCard'
import DataTable from '../components/DataTable'
import { useData } from '../context/DataContext'
import { useCurrency } from '../context/CurrencyContext'
import { formatDate, getStatusColor } from '../utils/helpers'

const isDark = () => document.documentElement.classList.contains('dark')

const INCOME_CATEGORIES = ['Income', 'Sales Revenue', 'Consulting', 'Service Fee', 'Investment', 'Other Income']

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const EXPENSE_COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#f59e0b', '#ef4444', '#6b7280']

const CustomTooltip = ({ active, payload, label }) => {
  const { formatCurrency } = useCurrency()
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl shadow-xl px-4 py-3 text-xs">
        <p className="font-semibold text-gray-800 dark:text-white mb-2">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-medium">
            {p.name}: {formatCurrency(p.value)}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function Dashboard({ setCurrentPage }) {
  const { transactions } = useData()
  const { formatCurrency, formatShort } = useCurrency()

  // ── Derived stats from live transactions ──────────────────────────────────
  const stats = useMemo(() => {
    const incomeTx = transactions.filter(t => INCOME_CATEGORIES.includes(t.category))
    const expenseTx = transactions.filter(t => !INCOME_CATEGORIES.includes(t.category))
    const totalIncome = incomeTx.reduce((s, t) => s + t.amount, 0)
    const totalExpenses = expenseTx.reduce((s, t) => s + t.amount, 0)
    const netProfit = totalIncome - totalExpenses
    const cashBalance = netProfit * 0.61 // approximate liquid balance ratio
    const pendingTransactions = transactions.filter(t => t.status === 'Pending').length
    return { totalIncome, totalExpenses, netProfit, cashBalance, pendingTransactions }
  }, [transactions])

  // ── Monthly chart data computed from transactions ─────────────────────────
  const monthlyData = useMemo(() => {
    const map = {}
    MONTHS.forEach(m => { map[m] = { month: m, income: 0, expenses: 0 } })
    transactions.forEach(t => {
      const d = new Date(t.date)
      const month = MONTHS[d.getMonth()]
      if (!month) return
      if (INCOME_CATEGORIES.includes(t.category)) {
        map[month].income += t.amount
      } else {
        map[month].expenses += t.amount
      }
    })
    return MONTHS.map(m => map[m])
  }, [transactions])

  // ── Only keep months that have any data ───────────────────────────────────
  const activeMonthlyData = useMemo(() =>
    monthlyData.filter(m => m.income > 0 || m.expenses > 0),
    [monthlyData]
  )

  // ── Expense breakdown pie chart (dynamic %) ───────────────────────────────
  const expenseCategories = useMemo(() => {
    const expenseTx = transactions.filter(t => !INCOME_CATEGORIES.includes(t.category))
    const total = expenseTx.reduce((s, t) => s + t.amount, 0)
    const catMap = {}
    expenseTx.forEach(t => {
      catMap[t.category] = (catMap[t.category] || 0) + t.amount
    })
    const cats = Object.entries(catMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
    const topTotal = cats.reduce((s, [, v]) => s + v, 0)
    const otherTotal = total - topTotal
    const result = cats.map(([name, value], i) => ({
      name,
      value: total > 0 ? Math.round((value / total) * 100) : 0,
      color: EXPENSE_COLORS[i],
    }))
    if (otherTotal > 0 && total > 0) {
      result.push({ name: 'Other', value: Math.round((otherTotal / total) * 100), color: EXPENSE_COLORS[5] })
    }
    return result
  }, [transactions])

  // ── Weekly cash flow (from actual tx dates) ───────────────────────────────
  const cashFlowData = useMemo(() => {
    const weeks = [
      { period: 'Week 1', inflow: 0, outflow: 0 },
      { period: 'Week 2', inflow: 0, outflow: 0 },
      { period: 'Week 3', inflow: 0, outflow: 0 },
      { period: 'Week 4', inflow: 0, outflow: 0 },
    ]
    transactions.forEach(t => {
      const day = new Date(t.date).getDate()
      const weekIdx = Math.min(Math.floor((day - 1) / 7), 3)
      if (INCOME_CATEGORIES.includes(t.category)) {
        weeks[weekIdx].inflow += t.amount
      } else {
        weeks[weekIdx].outflow += t.amount
      }
    })
    return weeks
  }, [transactions])

  // ── Financial performance progress bars (dynamic) ─────────────────────────
  const performanceMetrics = useMemo(() => {
    const incomeTx = transactions.filter(t => INCOME_CATEGORIES.includes(t.category))
    const expenseTx = transactions.filter(t => !INCOME_CATEGORIES.includes(t.category))
    const totalIncome = incomeTx.reduce((s, t) => s + t.amount, 0)
    const totalExpenses = expenseTx.reduce((s, t) => s + t.amount, 0)
    const netProfit = totalIncome - totalExpenses
    const REVENUE_TARGET = 50000

    // Revenue Target: % of how much income vs target
    const revenueTarget = Math.min(Math.round((totalIncome / REVENUE_TARGET) * 100), 100)

    // Expense Control: lower expense ratio = better control (inverted)
    const expenseRatio = totalIncome > 0 ? totalExpenses / totalIncome : 1
    const expenseControl = Math.max(0, Math.round((1 - expenseRatio) * 100))

    // Cost Reduction: pending transactions are unresolved costs — fewer = better
    const totalTx = transactions.length
    const pendingTx = transactions.filter(t => t.status === 'Pending').length
    const costReduction = totalTx > 0 ? Math.round(((totalTx - pendingTx) / totalTx) * 100) : 0

    // Profit Margin: net / income %
    const profitMargin = totalIncome > 0 ? Math.max(0, Math.round((netProfit / totalIncome) * 100)) : 0

    return [
      { label: 'Revenue Target', value: revenueTarget, color: 'from-blue-500 to-blue-700' },
      { label: 'Expense Control', value: expenseControl, color: 'from-emerald-500 to-emerald-700' },
      { label: 'Cost Reduction', value: costReduction, color: 'from-purple-500 to-purple-700' },
      { label: 'Profit Margin', value: profitMargin, color: 'from-amber-500 to-amber-700' },
    ]
  }, [transactions])

  // ── AI Financial Forecasting Engine ───────────────────────────────────────
  const forecast = useMemo(() => {
    // Determine active months
    const activeMonthsCount = Math.max(activeMonthlyData.length, 1)
    const avgInflow = stats.totalIncome / activeMonthsCount
    const avgOutflow = stats.totalExpenses / activeMonthsCount
    const avgNet = avgInflow - avgOutflow

    const m1 = Math.max(0, stats.cashBalance + avgNet)
    const m3 = Math.max(0, stats.cashBalance + (avgNet * 3))
    const m6 = Math.max(0, stats.cashBalance + (avgNet * 6))

    const burnRate = stats.totalIncome > 0 ? (stats.totalExpenses / stats.totalIncome) * 100 : 100

    let advice = {
      category: 'HEALTHY GROWTH',
      title: 'Kondisi Finansial Sangat Sehat',
      text: 'Rasio laba bersih Anda sangat optimal. Rekomendasi AI: Anda memiliki ruang kas surplus yang aman. Ini adalah momentum terbaik untuk melakukan ekspansi operasional, investasi portofolio, atau melunasi sisa tagihan utang sebelum jatuh tempo.',
      bg: 'bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border-emerald-500/20 text-emerald-800 dark:text-emerald-300',
      icon: Icons.Sparkles,
      iconColor: 'text-emerald-500'
    }

    if (stats.totalIncome === 0 && stats.totalExpenses === 0) {
      advice = {
        category: 'INITIALIZING AI',
        title: 'Menunggu Data Arus Kas',
        text: 'Mesin AI siap memproyeksikan arus kas dan memberikan rekomendasi taktis. Silakan tambahkan beberapa transaksi pemasukan atau pengeluaran di menu Data Transaksi untuk memulai analisis.',
        bg: 'bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border-blue-500/20 text-blue-800 dark:text-blue-300',
        icon: Icons.LineChart,
        iconColor: 'text-blue-500'
      }
    } else if (burnRate > 90) {
      advice = {
        category: 'CRITICAL RISK',
        title: 'Peringatan Burn Rate Ekstrim!',
        text: `Rasio pengeluaran bulanan Anda mencapai ${burnRate.toFixed(0)}%. Arus kas perusahaan sangat berisiko defisit. Segera lakukan penangguhan pembelian aset non-esensial dan evaluasi kategori biaya dengan batas anggaran yang kritis.`,
        bg: 'bg-gradient-to-br from-red-500/10 to-rose-600/10 border-red-500/20 text-red-800 dark:text-red-300',
        icon: Icons.AlertOctagon,
        iconColor: 'text-red-500'
      }
    } else if (burnRate > 70) {
      advice = {
        category: 'WARNING ALERT',
        title: 'Rasio Biaya Bulanan Meningkat',
        text: `Pengeluaran memakan ${burnRate.toFixed(0)}% dari total pemasukan. Rekomendasi: Perketat pengeluaran operasional, gunakan modul Whitelist IP untuk mencegah kebocoran internal, dan terapkan batas anggaran kategori yang lebih disiplin.`,
        bg: 'bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-500/20 text-amber-800 dark:text-amber-300',
        icon: Icons.AlertTriangle,
        iconColor: 'text-amber-500'
      }
    }

    return { m1, m3, m6, burnRate, advice, avgNet }
  }, [stats.cashBalance, stats.totalIncome, stats.totalExpenses, activeMonthlyData])

  // ── Stat card config ───────────────────────────────────────────────────────
  const statCards = [
    { title: 'Total Income', value: formatCurrency(stats.totalIncome), change: 12.5, icon: 'TrendingUp', iconColor: 'emerald', changeLabel: 'vs last year' },
    { title: 'Total Expenses', value: formatCurrency(stats.totalExpenses), change: -4.2, icon: 'TrendingDown', iconColor: 'rose', changeLabel: 'vs last year' },
    { title: 'Net Profit', value: formatCurrency(stats.netProfit), change: 18.7, icon: 'DollarSign', iconColor: 'blue', changeLabel: 'vs last year' },
    { title: 'Cash Balance', value: formatCurrency(stats.cashBalance), icon: 'Wallet', iconColor: 'purple', changeLabel: 'Current balance' },
    { title: 'Pending Transactions', value: stats.pendingTransactions.toString(), icon: 'Clock', iconColor: 'amber', changeLabel: 'Awaiting approval' },
  ]

  // ── Table columns ──────────────────────────────────────────────────────────
  const tableColumns = [
    { key: 'id', label: 'ID' },
    { key: 'date', label: 'Date', render: v => formatDate(v) },
    { key: 'description', label: 'Description' },
    { key: 'category', label: 'Category' },
    {
      key: 'amount', label: 'Amount', render: (v, row) => (
        <span className={`font-semibold ${INCOME_CATEGORIES.includes(row.category) ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
          {INCOME_CATEGORIES.includes(row.category) ? '+' : '-'}{formatCurrency(v)}
        </span>
      )
    },
    {
      key: 'status', label: 'Status', render: v => (
        <span className={`badge ${getStatusColor(v)}`}>{v}</span>
      )
    },
  ]

  const recentTx = transactions.slice(0, 6)

  return (
    <div className="space-y-5 p-4 lg:p-6">
      {/* Welcome Banner */}
      <div className="card p-5 bg-gradient-to-r from-blue-600 to-blue-800 border-0">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-white font-bold text-lg">Welcome back, Finance Staff!</h3>
            <p className="text-blue-200 text-sm mt-1">Here's your financial overview for January 2025. All systems running smoothly.</p>
          </div>
          <button onClick={() => setCurrentPage('income')} className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white text-sm font-semibold rounded-xl backdrop-blur transition-all">
            <Icons.FileText className="w-4 h-4" />
            View Report
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
        {statCards.map((s, i) => <StatCard key={i} {...s} />)}
      </div>

      {/* AI Financial Forecasting Panel */}
      <div className="card p-6 border-0 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 dark:from-indigo-950/20 dark:to-purple-950/20 border border-indigo-100/50 dark:border-indigo-900/20 shadow-xl shadow-indigo-500/5">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400">AI FINANCIAL FORECASTING</span>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
              </span>
            </div>
            <h3 className="font-bold text-sm text-gray-900 dark:text-white mt-1.5">Proyeksi Arus Kas & Rekomendasi Cerdas</h3>
            <p className="text-xs text-gray-400">Prediksi saldo likuid jangka pendek berdasarkan regresi rata-rata run-rate bulanan</p>
          </div>
          <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1.5 rounded-xl">
            Rata-rata Profit Bersih Bulanan: {formatCurrency(forecast.avgNet)}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card Proyeksi 1 Bulan */}
          <div className="bg-white dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800 p-4 rounded-2xl flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-500 flex-shrink-0">
              <Icons.TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Proyeksi 1 Bulan</p>
              <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">{formatCurrency(forecast.m1)}</p>
              <span className={`text-[10px] font-bold flex items-center gap-0.5 mt-1 ${forecast.avgNet >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                {forecast.avgNet >= 0 ? <Icons.ArrowUpRight className="w-3 h-3" /> : <Icons.ArrowDownRight className="w-3 h-3" />}
                {forecast.avgNet >= 0 ? 'Surplus Trend' : 'Defisit Trend'}
              </span>
            </div>
          </div>

          {/* Card Proyeksi 3 Bulan */}
          <div className="bg-white dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800 p-4 rounded-2xl flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/40 flex items-center justify-center text-purple-500 flex-shrink-0">
              <Icons.Zap className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Proyeksi 3 Bulan</p>
              <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">{formatCurrency(forecast.m3)}</p>
              <span className={`text-[10px] font-bold flex items-center gap-0.5 mt-1 ${forecast.avgNet >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                {forecast.avgNet >= 0 ? <Icons.ArrowUpRight className="w-3 h-3" /> : <Icons.ArrowDownRight className="w-3 h-3" />}
                {forecast.avgNet >= 0 ? 'Surplus Trend' : 'Defisit Trend'}
              </span>
            </div>
          </div>

          {/* Card Proyeksi 6 Bulan */}
          <div className="bg-white dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800 p-4 rounded-2xl flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-indigo-500 flex-shrink-0">
              <Icons.Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Proyeksi 6 Bulan</p>
              <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">{formatCurrency(forecast.m6)}</p>
              <span className={`text-[10px] font-bold flex items-center gap-0.5 mt-1 ${forecast.avgNet >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                {forecast.avgNet >= 0 ? <Icons.ArrowUpRight className="w-3 h-3" /> : <Icons.ArrowDownRight className="w-3 h-3" />}
                {forecast.avgNet >= 0 ? 'Surplus Trend' : 'Defisit Trend'}
              </span>
            </div>
          </div>

          {/* AI Recommendation Box */}
          <div className={`p-4 rounded-2xl border flex gap-3 lg:col-span-1 min-w-0 ${forecast.advice.bg}`}>
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center bg-white dark:bg-gray-800 flex-shrink-0 shadow-sm ${forecast.advice.iconColor}`}>
              <forecast.advice.icon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[8px] font-extrabold uppercase tracking-widest">{forecast.advice.category}</span>
              </div>
              <h4 className="font-bold text-xs mt-0.5 text-gray-900 dark:text-white truncate">{forecast.advice.title}</h4>
              <p className="text-[10px] mt-1 leading-relaxed text-gray-600 dark:text-gray-300 line-clamp-3 hover:line-clamp-none transition-all duration-300 cursor-pointer" title={forecast.advice.text}>
                {forecast.advice.text}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Monthly Line Chart */}
        <ChartCard title="Monthly Income vs Expenses" subtitle="Based on current transactions" className="xl:col-span-2">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={activeMonthlyData.length > 0 ? activeMonthlyData : monthlyData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark() ? '#1f2937' : '#f1f5f9'} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: isDark() ? '#64748b' : '#94a3b8' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: isDark() ? '#64748b' : '#94a3b8' }} tickLine={false} axisLine={false} tickFormatter={v => formatShort(v)} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="income" name="Income" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 0 }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="expenses" name="Expenses" stroke="#ef4444" strokeWidth={2.5} dot={{ r: 4, fill: '#ef4444', strokeWidth: 0 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Expense Pie Chart */}
        <ChartCard title="Expense Breakdown" subtitle="By category (%)">
          {expenseCategories.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={220}>
                <PieChart>
                  <Pie data={expenseCategories} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
                    {expenseCategories.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: isDark() ? '#1f2937' : '#fff', border: 'none', borderRadius: 12, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2 min-w-0">
                {expenseCategories.map((cat, i) => (
                  <div key={i} className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: cat.color }} />
                    <span className="text-xs text-gray-600 dark:text-gray-400 truncate">{cat.name}</span>
                    <span className="text-xs font-semibold text-gray-800 dark:text-gray-200 ml-auto">{cat.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[220px] text-gray-400 text-sm">No expense data</div>
          )}
        </ChartCard>
      </div>

      {/* Yearly Bar Chart — based on monthly income/expense totals grouped per year */}
      <ChartCard title="Monthly Financial Comparison" subtitle="Income vs Expenses this year" className="col-span-1">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }} barGap={8}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark() ? '#1f2937' : '#f1f5f9'} vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: isDark() ? '#64748b' : '#94a3b8' }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11, fill: isDark() ? '#64748b' : '#94a3b8' }} tickLine={false} axisLine={false} tickFormatter={v => formatShort(v)} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="income" name="Income" fill="#3b82f6" radius={[6, 6, 0, 0]} maxBarSize={36} />
            <Bar dataKey="expenses" name="Expenses" fill="#f59e0b" radius={[6, 6, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Recent Transactions */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-sm text-gray-900 dark:text-white">Recent Transactions</h3>
              <p className="text-xs text-gray-400 mt-0.5">Latest financial activity</p>
            </div>
            <button onClick={() => setCurrentPage('transactions')} className="btn-secondary text-xs">
              View All
            </button>
          </div>
          <DataTable
            columns={tableColumns}
            data={recentTx}
            actions={false}
            emptyMessage="No transactions found"
          />
        </div>

        {/* Cash Flow + Performance */}
        <div className="space-y-5">
          {/* Cash Flow Bar Chart */}
          <ChartCard title="Weekly Cash Flow" subtitle="Inflow vs Outflow">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={cashFlowData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark() ? '#1f2937' : '#f1f5f9'} vertical={false} />
                <XAxis dataKey="period" tick={{ fontSize: 10, fill: isDark() ? '#64748b' : '#94a3b8' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: isDark() ? '#64748b' : '#94a3b8' }} tickLine={false} axisLine={false} tickFormatter={v => formatShort(v)} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="inflow" name="Inflow" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={24} />
                <Bar dataKey="outflow" name="Outflow" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Financial Performance — dynamic progress bars */}
          <div className="card p-6">
            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-5">Financial Performance</h3>
            <div className="space-y-4">
              {performanceMetrics.map((item, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{item.label}</span>
                    <span className="text-xs font-bold text-gray-800 dark:text-white">{item.value}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${item.color} rounded-full transition-all duration-700`}
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}