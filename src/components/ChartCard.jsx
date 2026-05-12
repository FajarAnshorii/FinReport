import React from 'react'
import * as Icons from 'lucide-react'

export default function ChartCard({ title, subtitle, action, children, className = '' }) {
  return (
    <div className={`card p-6 ${className}`}>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-semibold text-sm text-gray-900 dark:text-white">{title}</h3>
          {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
        </div>
        {action && <div className="flex items-center gap-1.5">{action}</div>}
      </div>
      <div className="chart-container">{children}</div>
    </div>
  )
}