import * as Icons from 'lucide-react'

export const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { id: 'income', label: 'Laporan Pemasukan', icon: 'TrendingUp' },
  { id: 'expense', label: 'Laporan Pengeluaran', icon: 'TrendingDown' },
  { id: 'cashflow', label: 'Arus Kas', icon: 'RefreshCcw' },
  { id: 'financial-statement', label: 'Laporan Keuangan', icon: 'FileText' },
  { id: 'transactions', label: 'Data Transaksi', icon: 'Database' },
  { id: 'categories', label: 'Kategori', icon: 'Tags' },
  { id: 'users', label: 'Pengguna / Staf', icon: 'Users' },
  { id: 'debts', label: 'Utang & Piutang', icon: 'Briefcase' },
  { id: 'reimbursement', label: 'Kas Kecil & Reimburse', icon: 'Banknote' },
  { id: 'goals-assets', label: 'Target & Depresiasi', icon: 'Target' },
  { id: 'analytics', label: 'Analisis Rasio', icon: 'Cpu' },
  { id: 'audit-log', label: 'Log Aktivitas', icon: 'Activity' },
  { id: 'settings', label: 'Pengaturan', icon: 'Settings' },
]

export const cashFlowData = []

export const monthlyStats = []

export const incomeExpenseData = []

export const transactions = []

export const staffData = []

export const categoriesData = [
  { id: 1, name: 'Salary & Wages', type: 'Expense', total: 0, transactions: 0, icon: 'wallet', color: '#3b82f6' },
  { id: 2, name: 'Utilities', type: 'Expense', total: 0, transactions: 0, icon: 'zap', color: '#8b5cf6' },
  { id: 3, name: 'Supplies', type: 'Expense', total: 0, transactions: 0, icon: 'package', color: '#06b6d4' },
  { id: 4, name: 'Maintenance', type: 'Expense', total: 0, transactions: 0, icon: 'wrench', color: '#f59e0b' },
  { id: 5, name: 'Marketing', type: 'Expense', total: 0, transactions: 0, icon: 'megaphone', color: '#ef4444' },
  { id: 6, name: 'Sales Revenue', type: 'Income', total: 0, transactions: 0, icon: 'trending-up', color: '#10b981' },
  { id: 7, name: 'Consulting', type: 'Income', total: 0, transactions: 0, icon: 'briefcase', color: '#6366f1' },
  { id: 8, name: 'Service Fee', type: 'Income', total: 0, transactions: 0, icon: 'dollar-sign', color: '#ec4899' },
]

export const incomeSources = ['Sales Revenue', 'Consulting', 'Service Fee', 'Investment', 'Other Income', 'Income']
export const expenseCategoriesList = ['Salary', 'Utilities', 'Supplies', 'Maintenance', 'Marketing', 'Expense']
export const paymentMethods = ['Bank Transfer', 'Credit Card', 'Cash', 'Auto Debit', 'Direct Deposit']
