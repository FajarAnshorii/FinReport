import React, { useState } from 'react'
import * as Icons from 'lucide-react'
import { formatCurrency } from '../utils/helpers'
import { useData } from '../context/DataContext'
import CategoryModal from '../components/CategoryModal'
import ViewModal from '../components/ViewModal'
import ConfirmDialog from '../components/ConfirmDialog'

const iconMap = {
  wallet: Icons.Wallet, zap: Icons.Zap, package: Icons.Package,
  wrench: Icons.Wrench, megaphone: Icons.Megaphone,
  'trending-up': Icons.TrendingUp, briefcase: Icons.Briefcase,
  'dollar-sign': Icons.DollarSign, tag: Icons.Tag,
  'shopping-cart': Icons.ShoppingCart,
}

export default function Categories() {
  const { categories, addCategory, updateCategory, deleteCategory } = useData()
  const [showModal, setShowModal] = useState(false)
  const [editingCat, setEditingCat] = useState(null)
  const [viewingCat, setViewingCat] = useState(null)
  const [deletingCat, setDeletingCat] = useState(null)

  const handleAdd = (data) => addCategory(data)
  const handleEdit = (data) => { updateCategory(editingCat.id, data); setEditingCat(null) }
  const handleDelete = () => { if (deletingCat) deleteCategory(deletingCat.id); setDeletingCat(null) }

  return (
    <div className="space-y-5 p-4 lg:p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-base text-gray-900 dark:text-white">Categories</h2>
          <p className="text-sm text-gray-400 mt-0.5">Manage income and expense categories</p>
        </div>
        <button onClick={() => { setEditingCat(null); setShowModal(true) }} className="btn-primary text-xs">
          <Icons.Plus className="w-3.5 h-3.5" /> Add Category
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Income Categories', value: categories.filter(c => c.type === 'Income').length, icon: Icons.TrendingUp, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-900/40' },
          { label: 'Expense Categories', value: categories.filter(c => c.type === 'Expense').length, icon: Icons.TrendingDown, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-100 dark:bg-red-900/40' },
          { label: 'Total Transactions', value: categories.reduce((s, c) => s + c.transactions, 0), icon: Icons.Database, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-100 dark:bg-blue-900/40' },
          { label: 'Total Value', value: formatCurrency(categories.reduce((s, c) => s + c.total, 0)), icon: Icons.DollarSign, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-100 dark:bg-purple-900/40' },
        ].map((item, i) => (
          <div key={i} className="card p-5 flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl ${item.bg} flex items-center justify-center`}>
              <item.icon className={`w-5 h-5 ${item.color}`} />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-400">{item.label}</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {categories.map((cat, i) => {
          const Icon = iconMap[cat.icon] || Icons.Tag
          return (
            <div key={i} className="card p-5 hover:shadow-lg transition-all duration-200 group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: cat.color + '20' }}>
                    <Icon className="w-5 h-5" style={{ color: cat.color }} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-gray-900 dark:text-white">{cat.name}</h4>
                    <span className={`badge text-xs mt-0.5 ${cat.type === 'Income' ? 'badge-paid' : 'badge-pending'}`}>{cat.type}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setViewingCat(cat)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors" title="View">
                    <Icons.Eye className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => { setEditingCat(cat); setShowModal(true) }} className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/40 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors" title="Edit">
                    <Icons.Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setDeletingCat(cat)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors" title="Delete">
                    <Icons.Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3">
                  <p className="text-xs text-gray-400 mb-0.5">Total Value</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{formatCurrency(cat.total)}</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3">
                  <p className="text-xs text-gray-400 mb-0.5">Transactions</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{cat.transactions}</p>
                </div>
              </div>

              {cat.type === 'Expense' && cat.budgetLimit > 0 && (() => {
                const pct = Math.round((cat.total / cat.budgetLimit) * 100)
                const isOver = cat.total > cat.budgetLimit
                const barColor = pct < 70 ? 'bg-emerald-500' : pct < 90 ? 'bg-amber-500' : 'bg-red-500 animate-pulse'
                const textColor = pct < 70 ? 'text-emerald-600 dark:text-emerald-400' : pct < 90 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'
                const remaining = cat.budgetLimit - cat.total
                
                return (
                  <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-gray-400">Anggaran Bulanan</span>
                      <span className={textColor}>{pct}% Terpakai</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${barColor}`} 
                        style={{ width: `${Math.min(pct, 100)}%` }} 
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-medium">
                      <span className="text-gray-400 font-mono">Limit: {formatCurrency(cat.budgetLimit)}</span>
                      <span className={`${isOver ? 'text-red-600 dark:text-red-400 font-bold' : 'text-gray-500'}`}>
                        {isOver ? 'Over Budget!' : `Sisa: ${formatCurrency(remaining)}`}
                      </span>
                    </div>
                  </div>
                )
              })()}
            </div>
          )
        })}
      </div>

      {/* Categories Table */}
      <div className="card p-6">
        <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-4">All Categories</h3>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Type</th>
                <th>Total Value</th>
                <th>Anggaran Bulanan</th>
                <th>Transactions</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat, i) => {
                const Icon = iconMap[cat.icon] || Icons.Tag
                return (
                  <tr key={i}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: cat.color + '20' }}>
                          <Icon className="w-4 h-4" style={{ color: cat.color }} />
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white">{cat.name}</span>
                      </div>
                </td>
                    <td><span className={`badge ${cat.type === 'Income' ? 'badge-paid' : 'badge-pending'}`}>{cat.type}</span></td>
                    <td className="font-semibold">{formatCurrency(cat.total)}</td>
                    <td>
                      {cat.type === 'Expense' && cat.budgetLimit > 0 ? (
                        <span className={`px-2 py-1 text-xs font-semibold rounded-lg ${cat.total > cat.budgetLimit ? 'bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400 font-bold animate-pulse' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'}`}>
                          {formatCurrency(cat.budgetLimit)}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td>{cat.transactions}</td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button onClick={() => setViewingCat(cat)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-all" title="View">
                          <Icons.Eye className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => { setEditingCat(cat); setShowModal(true) }} className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/40 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all" title="Edit">
                          <Icons.Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => setDeletingCat(cat)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-all" title="Delete">
                          <Icons.Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      <ViewModal isOpen={!!viewingCat} onClose={() => setViewingCat(null)} data={viewingCat} type="category" />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingCat}
        onClose={() => setDeletingCat(null)}
        onConfirm={handleDelete}
        title="Delete Category"
        message={`Are you sure you want to delete "${deletingCat?.name}"? This action cannot be undone.`}
        type="danger"
      />

      {/* Add/Edit Modal */}
      <CategoryModal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingCat(null) }}
        onSubmit={editingCat ? handleEdit : handleAdd}
        initialData={editingCat || {}}
      />
    </div>
  )
}