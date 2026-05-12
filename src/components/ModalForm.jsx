import React, { useState, useEffect } from 'react'
import * as Icons from 'lucide-react'
import { useCurrency } from '../context/CurrencyContext'
import { useData } from '../context/DataContext'

export default function ModalForm({ isOpen, onClose, onSubmit, initialData = {}, title = 'Add Transaction', categories = [], incomeSources = [], paymentMethods = [] }) {
  const { currencyInfo, exchangeRate } = useCurrency()
  const { categories: richCategories } = useData()
  const [formData, setFormData] = useState({
    description: '', amount: '', category: '', type: 'Income', status: 'Pending', date: new Date().toISOString().split('T')[0], method: 'Bank Transfer',
  })

  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      setFormData({ ...initialData, amount: initialData.amount ? (initialData.amount * exchangeRate).toFixed(currencyInfo.decimals === 0 ? 0 : 2) : '' })
    } else {
      setFormData({ description: '', amount: '', category: '', type: 'Income', status: 'Pending', date: new Date().toISOString().split('T')[0], method: 'Bank Transfer' })
    }
  }, [initialData, isOpen, exchangeRate, currencyInfo])

  if (!isOpen) return null

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // Convert back to base currency before submitting
    onSubmit({ ...formData, amount: parseFloat(formData.amount) / exchangeRate })
    onClose()
  }

  const categoryOptions = formData.type === 'Income' ? incomeSources : categories

  const matchedCategory = formData.type === 'Expense' && richCategories.find(c => c.name === formData.category)
  const isOverBudget = matchedCategory && matchedCategory.budgetLimit > 0 && 
    ((matchedCategory.total + (parseFloat(formData.amount) / exchangeRate || 0)) > matchedCategory.budgetLimit)

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-bold text-base text-gray-900 dark:text-white">{title}</h3>
            <p className="text-xs text-gray-400 mt-0.5">Fill in the details below</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
            <Icons.X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type selector */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-gray-50 dark:bg-gray-800 rounded-xl">
            {['Income', 'Expense'].map(type => (
              <button
                key={type}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type, category: '' }))}
                className={`py-2 rounded-lg text-sm font-semibold transition-all ${formData.type === type ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Date</label>
              <input type="date" name="date" value={formData.date} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Amount ({currencyInfo.code})</label>
              <input type="number" name="amount" value={formData.amount} onChange={handleChange} placeholder="0" className="input-field" required min="0" step="any" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Description</label>
            <input type="text" name="description" value={formData.description} onChange={handleChange} placeholder="Enter description..." className="input-field" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Category</label>
              <select name="category" value={formData.category} onChange={handleChange} className="select-field" required>
                <option value="">Select category</option>
                {categoryOptions.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Payment Method</label>
              <select name="method" value={formData.method} onChange={handleChange} className="select-field" required>
                {paymentMethods.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Status</label>
            <select name="status" value={formData.status} onChange={handleChange} className="select-field">
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          {isOverBudget && (
            <div className="flex gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 text-amber-800 dark:text-amber-400">
              <Icons.AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-500 animate-bounce" />
              <div className="text-xs">
                <p className="font-bold">Peringatan: Over-Budget!</p>
                <p className="mt-0.5 text-amber-700/80 dark:text-amber-400/80">Nominal transaksi ini akan melebihi sisa anggaran bulanan untuk kategori "{formData.category}".</p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1 justify-center">{initialData && Object.keys(initialData).length > 0 ? 'Update' : 'Add'} Transaction</button>
          </div>
        </form>
      </div>
    </div>
  )
}