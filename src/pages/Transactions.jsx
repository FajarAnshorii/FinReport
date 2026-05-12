import React, { useState } from 'react'
import * as Icons from 'lucide-react'
import DataTable from '../components/DataTable'
import ReportFilter from '../components/ReportFilter'
import ModalForm from '../components/ModalForm'
import ViewModal from '../components/ViewModal'
import ConfirmDialog from '../components/ConfirmDialog'
import InvoiceModal from '../components/InvoiceModal'
import { transactions, incomeSources, expenseCategoriesList, paymentMethods } from '../data/mockData'
import { formatCurrency, formatDate, getStatusColor, exportToCSV, generatePDF } from '../utils/helpers'
import { useData } from '../context/DataContext'

const allCategories = [...new Set([...incomeSources, ...expenseCategoriesList])]

const tableColumns = [
  { key: 'id', label: 'ID' },
  { key: 'date', label: 'Date', render: v => formatDate(v) },
  { key: 'description', label: 'Description' },
  { key: 'category', label: 'Category' },
  { key: 'method', label: 'Payment Method' },
  {
    key: 'amount', label: 'Amount', render: (v, row) => (
      <span className={`font-semibold ${incomeSources.includes(row.category) ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
        {incomeSources.includes(row.category) ? '+' : '-'}{formatCurrency(v)}
      </span>
    )
  },
  { key: 'status', label: 'Status', render: v => <span className={`badge ${getStatusColor(v)}`}>{v}</span> },
]

export default function Transactions() {
  const { transactions: allTx, addTransaction, updateTransaction, deleteTransaction } = useData()
  const [showModal, setShowModal] = useState(false)
  const [editingTx, setEditingTx] = useState(null)
  const [viewingTx, setViewingTx] = useState(null)
  const [deletingTx, setDeletingTx] = useState(null)
  const [printingTx, setPrintingTx] = useState(null)
  const [filters, setFilters] = useState({ search: '', dateRange: 'all', category: 'all', status: 'all' })

  const filtered = allTx.filter(t => {
    if (filters.search && !t.description.toLowerCase().includes(filters.search.toLowerCase()) && !t.id.toLowerCase().includes(filters.search)) return false
    if (filters.category !== 'all' && t.category !== filters.category) return false
    if (filters.status !== 'all' && t.status !== filters.status) return false
    return true
  })

  const handleAdd = (data) => addTransaction(data)
  const handleEdit = (data) => { updateTransaction(editingTx.id, data); setEditingTx(null) }
  const handleDelete = () => { if (deletingTx) deleteTransaction(deletingTx.id); setDeletingTx(null) }

  const handleExportCSV = () => {
    const data = filtered.map(t => ({ ID: t.id, Date: t.date, Description: t.description, Category: t.category, Amount: t.amount, Status: t.status }))
    exportToCSV(data, 'transactions')
  }
  const handleExportPDF = () => {
    const data = filtered.map(t => ({ ID: t.id, Date: t.date, Description: t.description, Category: t.category, Method: t.method, Amount: t.amount, Status: t.status }))
    generatePDF(data, 'Transaction Report')
  }

  const totalIncome = filtered.filter(t => incomeSources.includes(t.category)).reduce((s, t) => s + t.amount, 0)
  const totalExpense = filtered.filter(t => !incomeSources.includes(t.category)).reduce((s, t) => s + t.amount, 0)

  return (
    <div className="space-y-5 p-4 lg:p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-base text-gray-900 dark:text-white">Transaction Data</h2>
          <p className="text-sm text-gray-400 mt-0.5">Manage all financial transactions</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={handleExportCSV} className="btn-secondary text-xs"><Icons.FileSpreadsheet className="w-3.5 h-3.5" /> CSV</button>
          <button onClick={handleExportPDF} className="btn-secondary text-xs"><Icons.Printer className="w-3.5 h-3.5" /> Print</button>
          <button onClick={() => { setEditingTx(null); setShowModal(true) }} className="btn-primary text-xs"><Icons.Plus className="w-3.5 h-3.5" /> Add Transaction</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Total Transactions</p>
          <p className="text-lg font-bold text-gray-900 dark:text-white mt-1">{filtered.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Total Income</p>
          <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">{formatCurrency(totalIncome)}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Total Expenses</p>
          <p className="text-lg font-bold text-red-600 dark:text-red-400 mt-1">{formatCurrency(totalExpense)}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Net Balance</p>
          <p className="text-lg font-bold text-blue-600 dark:text-blue-400 mt-1">{formatCurrency(totalIncome - totalExpense)}</p>
        </div>
      </div>

      {/* Table Card */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
          <h3 className="font-semibold text-sm text-gray-900 dark:text-white">All Transactions</h3>
          <span className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-full">{filtered.length} records</span>
        </div>
        <ReportFilter filters={filters} onFilterChange={setFilters} categories={allCategories} statuses={['Paid', 'Pending', 'Cancelled']} />
        <div className="mt-4">
          <DataTable
            columns={tableColumns}
            data={filtered}
            onEdit={(row) => { setEditingTx(row); setShowModal(true) }}
            onDelete={(row) => setDeletingTx(row)}
            onView={(row) => setViewingTx(row)}
            onPrint={(row) => setPrintingTx(row)}
            emptyMessage="No transactions found"
          />
        </div>
      </div>

      {/* View Modal */}
      <ViewModal isOpen={!!viewingTx} onClose={() => setViewingTx(null)} data={viewingTx} type="transaction" />

      {/* Invoice Modal */}
      <InvoiceModal isOpen={!!printingTx} onClose={() => setPrintingTx(null)} transaction={printingTx} />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingTx}
        onClose={() => setDeletingTx(null)}
        onConfirm={handleDelete}
        title="Delete Transaction"
        message={`Are you sure you want to delete "${deletingTx?.description}"? This action cannot be undone.`}
        type="danger"
      />

      {/* Add/Edit Modal */}
      <ModalForm
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingTx(null) }}
        onSubmit={editingTx ? handleEdit : handleAdd}
        initialData={editingTx || {}}
        title={editingTx ? 'Edit Transaction' : 'Add Transaction'}
        categories={allCategories}
        incomeSources={incomeSources}
        paymentMethods={paymentMethods}
      />
    </div>
  )
}