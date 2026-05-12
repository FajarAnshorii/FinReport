import React, { useState } from 'react'
import * as Icons from 'lucide-react'
import { formatCurrency } from '../utils/helpers'
import { useData } from '../context/DataContext'
import StaffModal from '../components/StaffModal'
import ViewModal from '../components/ViewModal'
import ConfirmDialog from '../components/ConfirmDialog'

export default function Users() {
  const { staff, addStaff, updateStaff, deleteStaff } = useData()
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingStaff, setEditingStaff] = useState(null)
  const [viewingStaff, setViewingStaff] = useState(null)
  const [deletingStaff, setDeletingStaff] = useState(null)

  const filtered = staff.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleAdd = (data) => addStaff(data)
  const handleEdit = (data) => { updateStaff(editingStaff.id, data); setEditingStaff(null) }
  const handleDelete = () => { if (deletingStaff) deleteStaff(deletingStaff.id); setDeletingStaff(null) }

  // SaaS Staff Quota Limits
  const saasUserRaw = localStorage.getItem('saas_current_user')
  const saasUser = saasUserRaw ? JSON.parse(saasUserRaw) : null
  const isDemoMode = localStorage.getItem('saas_demo_mode') === 'true'
  const activePlan = isDemoMode ? 'Enterprise' : (saasUser?.plan || 'Starter')

  const getMaxStaffLimit = () => {
    const plan = activePlan.toLowerCase()
    if (plan === 'enterprise') return Infinity
    if (plan === 'professional') return 5
    return 1 // Starter Plan
  }

  const handleAddClick = () => {
    if (staff.length >= getMaxStaffLimit()) {
      alert(`⚠️ Batas Staf Tercapai! Paket ${activePlan} Anda hanya mendukung maksimal ${getMaxStaffLimit()} staf keuangan. Silakan upgrade paket Anda di menu "Langganan & Billing" untuk menambah staf tanpa batas!`)
      return
    }
    setEditingStaff(null)
    setShowModal(true)
  }

  return (
    <div className="space-y-5 p-4 lg:p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-base text-gray-900 dark:text-white">Users / Staff</h2>
          <p className="text-sm text-gray-400 mt-0.5">Manage team members and access</p>
        </div>
        <button onClick={handleAddClick} className="btn-primary text-xs">
          <Icons.UserPlus className="w-3.5 h-3.5" /> Add Staff
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Staff', value: staff.length, icon: Icons.Users, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-100 dark:bg-blue-900/40' },
          { label: 'Active', value: staff.filter(s => s.status === 'Active').length, icon: Icons.CheckCircle, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-900/40' },
          { label: 'On Leave', value: staff.filter(s => s.status === 'On Leave').length, icon: Icons.Clock, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-900/40' },
          { label: 'Inactive', value: staff.filter(s => s.status === 'Inactive').length, icon: Icons.XCircle, color: 'text-gray-400', bg: 'bg-gray-100 dark:bg-gray-800' },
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

      {/* Search + Table */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
          <h3 className="font-semibold text-sm text-gray-900 dark:text-white">Team Members</h3>
          <div className="flex items-center gap-2 px-3.5 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl w-64">
            <Icons.Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search staff..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="bg-transparent outline-none text-xs text-gray-700 dark:text-gray-200 placeholder-gray-400 w-full"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <Icons.X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Staff Member</th>
                <th>Role</th>
                <th>Email</th>
                <th>Monthly Salary</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-gray-400 dark:text-gray-600">
                    <div className="flex flex-col items-center gap-2">
                      <Icons.Users className="w-8 h-8 opacity-50" />
                      <p>No staff members found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map(member => (
                  <tr key={member.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {member.avatar}
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white">{member.name}</span>
                      </div>
                    </td>
                    <td className="text-gray-600 dark:text-gray-400">{member.role}</td>
                    <td className="text-gray-500 dark:text-gray-400 text-xs">{member.email}</td>
                    <td className="font-semibold">{formatCurrency(member.salary)}</td>
                    <td>
                      <span className={`badge ${member.status === 'Active' ? 'badge-paid' : member.status === 'On Leave' ? 'badge-pending' : 'badge-cancelled'}`}>
                        {member.status}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button onClick={() => setViewingStaff(member)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-all" title="View">
                          <Icons.Eye className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => { setEditingStaff(member); setShowModal(true) }} className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/40 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all" title="Edit">
                          <Icons.Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => setDeletingStaff(member)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-all" title="Delete">
                          <Icons.Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      <ViewModal isOpen={!!viewingStaff} onClose={() => setViewingStaff(null)} data={viewingStaff} type="staff" />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingStaff}
        onClose={() => setDeletingStaff(null)}
        onConfirm={handleDelete}
        title="Delete Staff Member"
        message={`Are you sure you want to remove "${deletingStaff?.name}" from the team? This action cannot be undone.`}
        type="danger"
      />

      {/* Add/Edit Modal */}
      <StaffModal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingStaff(null) }}
        onSubmit={editingStaff ? handleEdit : handleAdd}
        initialData={editingStaff || {}}
      />
    </div>
  )
}