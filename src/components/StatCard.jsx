import React from 'react'
import * as Icons from 'lucide-react'

export default function StatCard({ title, value, change, changeLabel, icon, iconColor = 'blue', iconBg }) {
  const colorMap = {
    blue: { bg: 'bg-blue-100 dark:bg-blue-900/40', text: 'text-blue-600 dark:text-blue-400' },
    emerald: { bg: 'bg-emerald-100 dark:bg-emerald-900/40', text: 'text-emerald-600 dark:text-emerald-400' },
    amber: { bg: 'bg-amber-100 dark:bg-amber-900/40', text: 'text-amber-600 dark:text-amber-400' },
    purple: { bg: 'bg-purple-100 dark:bg-purple-900/40', text: 'text-purple-600 dark:text-purple-400' },
    rose: { bg: 'bg-rose-100 dark:bg-rose-900/40', text: 'text-rose-600 dark:text-rose-400' },
    cyan: { bg: 'bg-cyan-100 dark:bg-cyan-900/40', text: 'text-cyan-600 dark:text-cyan-400' },
  }

  const colors = colorMap[iconColor] || colorMap.blue

  return (
    <div className="stat-card group">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-11 h-11 rounded-xl ${colors.bg} flex items-center justify-center transition-transform duration-200 group-hover:scale-110`}>
          {React.createElement(Icons[icon] || Icons.BarChart2, { className: `w-5.5 h-5.5 ${colors.text}`, style: { width: 22, height: 22 } })}
        </div>
        {change !== undefined && (
          <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg ${change >= 0 ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400' : 'bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400'}`}>
            {React.createElement(change >= 0 ? Icons.TrendingUp : Icons.TrendingDown, { className: 'w-3 h-3' })}
            {Math.abs(change)}%
          </span>
        )}
      </div>
      <div>
        <p className="text-xs font-medium text-gray-400 dark:text-gray-500 mb-1 uppercase tracking-wide">{title}</p>
        <p className="text-xl font-bold text-gray-900 dark:text-white leading-tight">{value}</p>
        {changeLabel && <p className="text-xs text-gray-400 mt-1">{changeLabel}</p>}
      </div>
    </div>
  )
}