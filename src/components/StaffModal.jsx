import React, { useState, useEffect } from 'react'
import * as Icons from 'lucide-react'
import { useCurrency } from '../context/CurrencyContext'

export default function StaffModal({ isOpen, onClose, onSubmit, initialData = {} }) {
  const { currencyInfo, exchangeRate } = useCurrency()
  const [form, setForm] = useState({
    name: '', role: '', email: '', salary: '', status: 'Active',
  })

  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      setForm({
        name: initialData.name || '',
        role: initialData.role || '',
        email: initialData.email || '',
        salary: initialData.salary ? (initialData.salary * exchangeRate).toFixed(currencyInfo.decimals === 0 ? 0 : 2) : '',
        status: initialData.status || 'Active',
      })
    } else {
      setForm({ name: '', role: '', email: '', salary: '', status: 'Active' })
    }
  }, [initialData, isOpen, exchangeRate, currencyInfo])

  if (!isOpen) return null

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }))
  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({ ...form, salary: parseFloat(form.salary) / exchangeRate })
    onClose()
  }

  const isEdit = initialData && Object.keys(initialData).length > 0

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content max-w-md p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-bold text-base text-gray-900 dark:text-white">{isEdit ? 'Edit Staff' : 'Add Staff'}</h3>
            <p className="text-xs text-gray-400 mt-0.5">Staff member information</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors">
            <Icons.X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Avatar Preview */}
          <div className="flex items-center justify-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xl font-bold">
              {form.name ? form.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '??'}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Full Name</label>
            <input type="text" value={form.name} onChange={e => handleChange('name', e.target.value)} className="input-field" placeholder="e.g., John Doe" required />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Role / Position</label>
            <input type="text" value={form.role} onChange={e => handleChange('role', e.target.value)} className="input-field" placeholder="e.g., Accountant" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Email</label>
              <input type="email" value={form.email} onChange={e => handleChange('email', e.target.value)} className="input-field" placeholder="email@company.com" required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Monthly Salary ({currencyInfo.code})</label>
              <input type="number" value={form.salary} onChange={e => handleChange('salary', e.target.value)} className="input-field" placeholder="0" required min="0" step="any" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Status</label>
            <select value={form.status} onChange={e => handleChange('status', e.target.value)} className="select-field">
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1 justify-center">{isEdit ? 'Update' : 'Add'} Staff</button>
          </div>
        </form>
      </div>
    </div>
  )
}