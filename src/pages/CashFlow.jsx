import React, { useState } from 'react'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import * as Icons from 'lucide-react'
import ChartCard from '../components/ChartCard'
import { cashFlowData, transactions } from '../data/mockData'
import { formatCurrency, formatDate, getStatusColor } from '../utils/helpers'

const isDark = () => document.documentElement.classList.contains('dark')

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl shadow-xl px-4 py-3 text-xs">
        <p className="font-semibold text-gray-800 dark:text-white mb-1">{label}</p>
        {payload.map((p, i) => <p key={i} style={{ color: p.color }} className="font-medium">{p.name}: {formatCurrency(p.value)}</p>)}
      </div>
    )
  }
  return null
}

export default function CashFlow() {
  const [viewMode, setViewMode] = useState('bar')

  const totalInflow = cashFlowData.reduce((s, w) => s + w.inflow, 0)
  const totalOutflow = cashFlowData.reduce((s, w) => s + w.outflow, 0)
  const netCash = totalInflow - totalOutflow

  return (
    <div className="space-y-5 p-4 lg:p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-base text-gray-900 dark:text-white">Cash Flow</h2>
          <p className="text-sm text-gray-400 mt-0.5">Monitor your inflow, outflow, and net cash position</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary text-xs"><Icons.Download className="w-3.5 h-3.5" /> Export</button>
          <button className="btn-secondary text-xs"><Icons.Printer className="w-3.5 h-3.5" /> Print</button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-6 border-l-4 border-l-emerald-500">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
              <Icons.ArrowDownCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-400">Total Inflow</p>
              <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(totalInflow)}</p>
            </div>
          </div>
          <p className="text-xs text-gray-400">This month combined inflows</p>
        </div>

        <div className="card p-6 border-l-4 border-l-red-500">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/40 flex items-center justify-center">
              <Icons.ArrowUpCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-400">Total Outflow</p>
              <p className="text-lg font-bold text-red-600 dark:text-red-400">{formatCurrency(totalOutflow)}</p>
            </div>
          </div>
          <p className="text-xs text-gray-400">This month combined outflows</p>
        </div>

        <div className="card p-6 border-l-4 border-l-blue-500">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">
              <Icons.Wallet className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-400">Net Cash Flow</p>
              <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{formatCurrency(netCash)}</p>
            </div>
          </div>
          <p className="text-xs text-gray-400">Total net position</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <ChartCard title="Weekly Inflow vs Outflow" subtitle="Bar comparison">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={cashFlowData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }} barGap={8}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark() ? '#1f2937' : '#f1f5f9'} vertical={false} />
              <XAxis dataKey="period" tick={{ fontSize: 11, fill: isDark() ? '#64748b' : '#94a3b8' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: isDark() ? '#64748b' : '#94a3b8' }} tickLine={false} axisLine={false} tickFormatter={v => `$${v / 1000}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="inflow" name="Inflow" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={40} />
              <Bar dataKey="outflow" name="Outflow" fill="#ef4444" radius={[6, 6, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Net Cash Flow" subtitle="Weekly net position">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={cashFlowData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark() ? '#1f2937' : '#f1f5f9'} />
              <XAxis dataKey="period" tick={{ fontSize: 11, fill: isDark() ? '#64748b' : '#94a3b8' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: isDark() ? '#64748b' : '#94a3b8' }} tickLine={false} axisLine={false} tickFormatter={v => `$${v / 1000}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="net" name="Net Cash" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 5, fill: '#3b82f6' }} activeDot={{ r: 7 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Cash Flow Table */}
      <div className="card p-6">
        <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-4">Weekly Cash Flow Breakdown</h3>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Period</th>
                <th>Inflow</th>
                <th>Outflow</th>
                <th>Net Cash Flow</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {cashFlowData.map((w, i) => (
                <tr key={i}>
                  <td className="font-medium">{w.period}</td>
                  <td className="text-emerald-600 dark:text-emerald-400 font-semibold">{formatCurrency(w.inflow)}</td>
                  <td className="text-red-600 dark:text-red-400 font-semibold">{formatCurrency(w.outflow)}</td>
                  <td className="font-semibold text-blue-600 dark:text-blue-400">{formatCurrency(w.net)}</td>
                  <td>
                    <span className={`badge ${w.net > 0 ? 'badge-paid' : 'badge-cancelled'}`}>
                      {w.net > 0 ? 'Positive' : 'Negative'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}