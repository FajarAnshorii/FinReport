import React from 'react'
import * as Icons from 'lucide-react'

export default function ReportFilter({ filters, onFilterChange, categories = [], statuses = [] }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Search */}
      <div className="flex items-center gap-2 px-3.5 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl flex-1 min-w-48">
        <Icons.Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search transactions..."
          value={filters.search}
          onChange={e => onFilterChange({ ...filters, search: e.target.value })}
          className="bg-transparent outline-none text-xs text-gray-700 dark:text-gray-200 placeholder-gray-400 w-full"
        />
        {filters.search && (
          <button onClick={() => onFilterChange({ ...filters, search: '' })} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <Icons.X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Date Range */}
      <select
        value={filters.dateRange}
        onChange={e => onFilterChange({ ...filters, dateRange: e.target.value })}
        className="select-field min-w-36"
      >
        <option value="all">All Dates</option>
        <option value="today">Today</option>
        <option value="week">This Week</option>
        <option value="month">This Month</option>
        <option value="quarter">This Quarter</option>
        <option value="year">This Year</option>
        <option value="custom">Custom Range</option>
      </select>

      {/* Category */}
      {categories.length > 0 && (
        <select
          value={filters.category}
          onChange={e => onFilterChange({ ...filters, category: e.target.value })}
          className="select-field min-w-36"
        >
          <option value="all">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      )}

      {/* Status */}
      {statuses.length > 0 && (
        <select
          value={filters.status}
          onChange={e => onFilterChange({ ...filters, status: e.target.value })}
          className="select-field min-w-32"
        >
          <option value="all">All Status</option>
          {statuses.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      )}

      {/* Reset */}
      {(filters.search || filters.category !== 'all' || filters.status !== 'all' || filters.dateRange !== 'all') && (
        <button
          onClick={() => onFilterChange({ search: '', dateRange: 'all', category: 'all', status: 'all' })}
          className="btn-secondary text-xs"
        >
          <Icons.FilterX className="w-3.5 h-3.5" />
          Clear
        </button>
      )}
    </div>
  )
}