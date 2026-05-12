import React from 'react'
import * as Icons from 'lucide-react'
import { formatCurrency, formatDate } from '../utils/helpers'

export default function ViewModal({ isOpen, onClose, data, type = 'transaction' }) {
  if (!isOpen || !data) return null

  if (type === 'transaction') {
    const isIncome = ['Income', 'Sales Revenue', 'Consulting', 'Service Fee'].includes(data.category)
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content max-w-lg" onClick={e => e.stopPropagation()}>
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isIncome ? 'bg-emerald-100 dark:bg-emerald-900/40' : 'bg-red-100 dark:bg-red-900/40'}`}>
                <Icons.FileText className={`w-5 h-5 ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`} />
              </div>
              <div>
                <h3 className="font-bold text-sm text-gray-900 dark:text-white">Transaction Details</h3>
                <p className="text-xs text-gray-400">{data.id}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
              <Icons.X className="w-5 h-5" />
            </button>
          </div>

          {/* Amount Banner */}
          <div className={`mx-6 mt-5 rounded-2xl p-5 text-center ${isIncome ? 'bg-emerald-50 dark:bg-emerald-950/30' : 'bg-red-50 dark:bg-red-950/30'}`}>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Amount</p>
            <p className={`text-3xl font-bold ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
              {isIncome ? '+' : '-'}{formatCurrency(data.amount)}
            </p>
            <span className={`badge mt-2 ${isIncome ? 'badge-paid' : 'badge-cancelled'}`}>{data.status}</span>
          </div>

          {/* Details Grid */}
          <div className="px-6 py-5 space-y-4">
            {[
              { label: 'Description', value: data.description, icon: Icons.FileText },
              { label: 'Date', value: formatDate(data.date), icon: Icons.Calendar },
              { label: 'Category', value: data.category, icon: Icons.Tag },
              { label: 'Payment Method', value: data.method, icon: Icons.CreditCard },
              { label: 'Transaction Type', value: data.type || (isIncome ? 'Income' : 'Expense'), icon: Icons.ArrowUpDown },
              { label: 'Status', value: data.status, icon: Icons.Activity },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-50 dark:border-gray-800 last:border-0">
                <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-4 h-4 text-gray-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-400">{item.label}</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{item.value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="px-6 pb-5">
            <button onClick={onClose} className="btn-secondary w-full justify-center">
              <Icons.X className="w-4 h-4" /> Close
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Category type
  if (type === 'category') {
    const iconMap = { wallet: Icons.Wallet, zap: Icons.Zap, package: Icons.Package, wrench: Icons.Wrench, megaphone: Icons.Megaphone, 'trending-up': Icons.TrendingUp, briefcase: Icons.Briefcase, 'dollar-sign': Icons.DollarSign }
    const Icon = iconMap[data.icon] || Icons.Tag
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content max-w-md" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: data.color + '25' }}>
                <Icon className="w-5 h-5" style={{ color: data.color }} />
              </div>
              <div>
                <h3 className="font-bold text-sm text-gray-900 dark:text-white">Category Details</h3>
                <p className="text-xs text-gray-400">{data.name}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors">
              <Icons.X className="w-5 h-5" />
            </button>
          </div>
          <div className="px-6 py-5 space-y-4">
            {[
              { label: 'Category Name', value: data.name, icon: Icons.Tag },
              { label: 'Type', value: data.type, icon: Icons.ArrowUpDown },
              { label: 'Total Value', value: formatCurrency(data.total), icon: Icons.DollarSign },
              { label: 'Transactions', value: data.transactions + ' records', icon: Icons.Database },
              { label: 'Icon', value: data.icon, icon: Icons.Image },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-50 dark:border-gray-800 last:border-0">
                <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-4 h-4 text-gray-400" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-400">{item.label}</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="px-6 pb-5">
            <button onClick={onClose} className="btn-secondary w-full justify-center">Close</button>
          </div>
        </div>
      </div>
    )
  }

  // Staff/User type
  if (type === 'staff') {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content max-w-md" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white">Staff Details</h3>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors">
              <Icons.X className="w-5 h-5" />
            </button>
          </div>
          <div className="px-6 py-5 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xl font-bold mb-3">
              {data.avatar}
            </div>
            <h4 className="text-lg font-bold text-gray-900 dark:text-white">{data.name}</h4>
            <p className="text-sm text-gray-400">{data.role}</p>
            <span className={`badge mt-2 ${data.status === 'Active' ? 'badge-paid' : data.status === 'On Leave' ? 'badge-pending' : 'badge-cancelled'}`}>{data.status}</span>
          </div>
          <div className="px-6 pb-5 space-y-4">
            {[
              { label: 'Email', value: data.email, icon: Icons.Mail },
              { label: 'Monthly Salary', value: formatCurrency(data.salary), icon: Icons.DollarSign },
              { label: 'Staff ID', value: `STF-${String(data.id).padStart(4, '0')}`, icon: Icons.Hash },
              { label: 'Department', value: 'Finance & Accounting', icon: Icons.Building },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-50 dark:border-gray-800 last:border-0">
                <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-4 h-4 text-gray-400" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-400">{item.label}</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="px-6 pb-5">
            <button onClick={onClose} className="btn-secondary w-full justify-center">Close</button>
          </div>
        </div>
      </div>
    )
  }

  return null
}