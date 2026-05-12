import React, { useState } from 'react'
import * as Icons from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useCurrency } from '../context/CurrencyContext'
import { useSettings } from '../context/SettingsContext'

export default function Navbar({ currentPage, setCurrentPage, onLogout }) {
  const { darkMode, toggleDarkMode, toggleSidebar } = useTheme()
  const { currencyInfo } = useCurrency()
  const { settings } = useSettings()
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfile, setShowProfile] = useState(false)

  // Load SaaS current active user from localStorage
  const saasUserRaw = localStorage.getItem('saas_current_user')
  const saasUser = saasUserRaw ? JSON.parse(saasUserRaw) : null

  const notifications = [
    { id: 1, text: 'Pembayaran tagihan Anda berhasil dikonfirmasi', time: 'Barusan', icon: 'check-circle', unread: true },
    { id: 2, text: 'Laporan laba rugi bulan ini siap dicetak', time: '1 jam lalu', icon: 'file-text', unread: false },
    { id: 3, text: 'Arus kas terpantau tumbuh sehat', time: '3 jam lalu', icon: 'trending-up', unread: false },
  ]
  const unreadCount = notifications.filter(n => n.unread).length

  const pageTitle = {
    dashboard: 'Dashboard Utama', 
    income: 'Laporan Kas Masuk', 
    expense: 'Laporan Kas Keluar',
    cashflow: 'Arus Kas Harian', 
    'financial-statement': 'Laporan Laba Rugi A4', 
    transactions: 'Buku Besar Ledger',
    categories: 'Kategori Pembukuan', 
    users: 'Manajemen Staf', 
    debts: 'Utang & Piutang Dagang',
    reimbursement: 'Reimbursement Staf',
    'goals-assets': 'Target & Depresiasi Aset',
    analytics: 'Rasio Likuiditas Keuangan',
    'audit-log': 'Audit Trail Log',
    settings: 'Pengaturan Sistem', 
    billing: 'Detail Langganan & Billing',
    admin: 'Platform SaaS Admin Controller',
    login: 'Login Masuk',
  }

  const getBreadcrumb = () => {
    return pageTitle[currentPage] || 'Dashboard Finansial'
  }

  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-100 dark:border-gray-800">
      <div className="flex items-center justify-between px-4 lg:px-6 h-16">
        {/* Left side */}
        <div className="flex items-center gap-3">
          <button onClick={toggleSidebar} className="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors">
            <Icons.Menu className="w-5 h-5" />
          </button>
          <div>
            <h2 className="font-bold text-sm sm:text-base text-gray-900 dark:text-white leading-tight">{getBreadcrumb()}</h2>
            <p className="text-[10px] sm:text-xs text-gray-400 font-medium">
              {new Date().toLocaleDateString('id-ID', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {/* Dark Mode toggle */}
          <button 
            onClick={toggleDarkMode}
            className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
            title="Ganti Tema"
          >
            {darkMode ? <Icons.Sun className="w-4.5 h-4.5" /> : <Icons.Moon className="w-4.5 h-4.5" />}
          </button>

          {/* Currency Badge */}
          <button
            onClick={() => setCurrentPage('settings')}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors"
            title="Ganti mata uang"
          >
            <span className="text-sm leading-none">{currencyInfo.flag}</span>
            <span className="text-[10px] font-bold text-blue-700 dark:text-blue-300">{currencyInfo.code}</span>
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => { setShowNotifications(!showNotifications); setShowProfile(false) }}
              className="relative p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
            >
              <Icons.Bell className="w-4.5 h-4.5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-red-500 text-white text-[8px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                  <p className="font-bold text-xs text-gray-900 dark:text-white">Notifikasi Platform</p>
                  <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold cursor-pointer hover:underline">Tandai dibaca</span>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifications.map(n => (
                    <div key={n.id} className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer border-b border-gray-50 dark:border-gray-800 last:border-0 ${n.unread ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''}`}>
                      <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-blue-500 flex items-center justify-center flex-shrink-0">
                        <Icons.CheckCircle className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-medium text-gray-800 dark:text-gray-200 leading-relaxed">{n.text}</p>
                        <p className="text-[9px] text-gray-400 mt-0.5">{n.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => { setShowProfile(!showProfile); setShowNotifications(false) }}
              className="flex items-center gap-2 p-1 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-700 flex items-center justify-center text-white text-xs font-bold uppercase">
                {saasUser ? saasUser.staffName.slice(0, 2) : settings.initials}
              </div>
              <div className="hidden sm:block text-left max-w-[120px]">
                <p className="text-xs font-bold text-gray-800 dark:text-white truncate">
                  {saasUser ? saasUser.staffName : settings.staffName}
                </p>
                <p className="text-[10px] text-gray-400 truncate">
                  {saasUser ? saasUser.companyName.split(' ')[0] : settings.staffRole}
                </p>
              </div>
              <Icons.ChevronDown className="hidden sm:block w-3.5 h-3.5 text-gray-400" />
            </button>

            {showProfile && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                  <p className="font-bold text-xs text-gray-900 dark:text-white">{saasUser ? saasUser.staffName : settings.staffName}</p>
                  <p className="text-[10px] text-gray-400 truncate">{saasUser ? saasUser.email : settings.staffEmail}</p>
                </div>
                <div className="py-1">
                  <button onClick={() => { setCurrentPage('settings'); setShowProfile(false) }} className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium">
                    <Icons.Settings className="w-4 h-4 text-gray-400" /> Pengaturan Sistem
                  </button>
                  {saasUser?.role !== 'admin' && saasUser?.email && (
                    <button onClick={() => { setCurrentPage('billing'); setShowProfile(false) }} className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium">
                      <Icons.CreditCard className="w-4 h-4 text-gray-400" /> Detail Langganan & Billing
                    </button>
                  )}
                  <div className="border-t border-gray-100 dark:border-gray-800 my-1" />
                  <button 
                    onClick={() => {
                      setShowProfile(false)
                      if (onLogout) {
                        onLogout()
                      } else {
                        setCurrentPage('login')
                      }
                    }} 
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors font-semibold"
                  >
                    <Icons.LogOut className="w-4 h-4" /> Keluar Aplikasi
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}