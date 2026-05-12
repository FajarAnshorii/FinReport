import React, { useState, useEffect } from 'react'
import * as Icons from 'lucide-react'

const iconOptions = [
  { value: 'wallet', label: 'Wallet', icon: Icons.Wallet },
  { value: 'zap', label: 'Zap', icon: Icons.Zap },
  { value: 'package', label: 'Package', icon: Icons.Package },
  { value: 'wrench', label: 'Wrench', icon: Icons.Wrench },
  { value: 'megaphone', label: 'Megaphone', icon: Icons.Megaphone },
  { value: 'trending-up', label: 'Trending Up', icon: Icons.TrendingUp },
  { value: 'briefcase', label: 'Briefcase', icon: Icons.Briefcase },
  { value: 'dollar-sign', label: 'Dollar Sign', icon: Icons.DollarSign },
  { value: 'tag', label: 'Tag', icon: Icons.Tag },
  { value: 'shopping-cart', label: 'Cart', icon: Icons.ShoppingCart },
]

const colorOptions = [
  '#3b82f6', '#10b981', '#8b5cf6', '#06b6d4', '#f59e0b', '#ef4444', '#ec4899', '#6366f1', '#6b7280', '#14b8a6',
]

import { useCurrency } from '../context/CurrencyContext'

export default function CategoryModal({ isOpen, onClose, onSubmit, initialData = {} }) {
  const { exchangeRate, currencyInfo } = useCurrency()
  const [form, setForm] = useState({ name: '', type: 'Expense', icon: 'wallet', color: '#3b82f6', budgetLimit: '' })

  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      setForm({ 
        name: initialData.name, 
        type: initialData.type, 
        icon: initialData.icon, 
        color: initialData.color,
        budgetLimit: initialData.budgetLimit ? Math.round(initialData.budgetLimit * exchangeRate) : ''
      })
    } else {
      setForm({ name: '', type: 'Expense', icon: 'wallet', color: '#3b82f6', budgetLimit: '' })
    }
  }, [initialData, isOpen, exchangeRate])

  if (!isOpen) return null

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }))
  const handleSubmit = (e) => { 
    e.preventDefault()
    onSubmit({
      ...form,
      budgetLimit: form.type === 'Expense' && form.budgetLimit ? parseFloat(form.budgetLimit) / exchangeRate : 0
    })
    onClose() 
  }

  const isEdit = initialData && Object.keys(initialData).length > 0

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content max-w-md p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-bold text-base text-gray-900 dark:text-white">{isEdit ? 'Edit Category' : 'Add Category'}</h3>
            <p className="text-xs text-gray-400 mt-0.5">Manage category details</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors">
            <Icons.X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Selector */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-gray-50 dark:bg-gray-800 rounded-xl">
            {['Income', 'Expense'].map(t => (
              <button key={t} type="button" onClick={() => handleChange('type', t)}
                className={`py-2 rounded-lg text-sm font-semibold transition-all ${form.type === t ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-gray-400'}`}>
                {t}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Category Name</label>
            <input type="text" value={form.name} onChange={e => handleChange('name', e.target.value)} className="input-field" placeholder="e.g., Office Supplies" required />
          </div>

          {form.type === 'Expense' && (
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Batas Anggaran Bulanan ({currencyInfo.symbol})</label>
              <input 
                type="number" 
                value={form.budgetLimit} 
                onChange={e => handleChange('budgetLimit', e.target.value)} 
                className="input-field" 
                placeholder="Contoh: 15000000 (Isi 0 jika tidak dibatasi)" 
                min="0"
              />
            </div>
          )}

          {/* Icon Picker */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">Icon</label>
            <div className="grid grid-cols-5 gap-2">
              {iconOptions.map(opt => {
                const Icon = opt.icon
                return (
                  <button key={opt.value} type="button" onClick={() => handleChange('icon', opt.value)}
                    className={`w-full aspect-square rounded-xl flex items-center justify-center transition-all ${form.icon === opt.value ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-gray-900' : 'hover:bg-gray-100 dark:hover:bg-gray-800'} ${form.icon === opt.value ? '' : 'bg-gray-50 dark:bg-gray-800'}`}>
                    <Icon className="w-4 h-4" style={{ color: form.icon === opt.value ? form.color : '#6b7280' }} />
                  </button>
                )
              })}
            </div>
          </div>

          {/* Color Picker */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">Color</label>
            <div className="flex items-center gap-2 flex-wrap">
              {colorOptions.map(color => (
                <button key={color} type="button" onClick={() => handleChange('color', color)}
                  className={`w-7 h-7 rounded-full transition-all ${form.color === color ? 'ring-2 ring-offset-2 ring-gray-400 dark:ring-offset-gray-900' : 'hover:scale-110'}`}
                  style={{ background: color }} />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1 justify-center">{isEdit ? 'Update' : 'Add'} Category</button>
          </div>
        </form>
      </div>
    </div>
  )
}