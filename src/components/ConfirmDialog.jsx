import React from 'react'
import * as Icons from 'lucide-react'

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, type = 'danger' }) {
  if (!isOpen) return null

  const icons = {
    danger: { icon: Icons.Trash2, bg: 'bg-red-100 dark:bg-red-900/40', color: 'text-red-600 dark:text-red-400' },
    warning: { icon: Icons.AlertTriangle, bg: 'bg-amber-100 dark:bg-amber-900/40', color: 'text-amber-600 dark:text-amber-400' },
  }
  const cfg = icons[type] || icons.danger
  const Icon = cfg.icon

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content max-w-sm p-6" onClick={e => e.stopPropagation()}>
        <div className="flex flex-col items-center text-center">
          <div className={`w-14 h-14 rounded-full ${cfg.bg} flex items-center justify-center mb-4`}>
            <Icon className={`w-6 h-6 ${cfg.color}`} />
          </div>
          <h3 className="font-bold text-base text-gray-900 dark:text-white mb-2">{title}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{message}</p>
          <div className="flex items-center gap-3 w-full">
            <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button onClick={onConfirm} className={`flex-1 justify-center inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl transition-all ${type === 'danger' ? 'bg-red-600 hover:bg-red-700 text-white shadow-sm hover:shadow-md' : 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'}`}>
              <Icons.Check className="w-4 h-4" /> Confirm
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}