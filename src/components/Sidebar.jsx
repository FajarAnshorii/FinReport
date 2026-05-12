import React from 'react'
import * as Icons from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { navItems } from '../data/mockData'
import { useSettings } from '../context/SettingsContext'

export default function Sidebar({ currentPage, setCurrentPage }) {
  const { sidebarOpen, closeSidebar } = useTheme()
  const { settings } = useSettings()

  const handleNav = (id) => {
    setCurrentPage(id)
    closeSidebar()
  }

  // Load SaaS current active user from localStorage
  const saasUserRaw = localStorage.getItem('saas_current_user')
  const saasUser = saasUserRaw ? JSON.parse(saasUserRaw) : null
  const isDemoMode = localStorage.getItem('saas_demo_mode') === 'true'
  const activePlan = isDemoMode ? 'Enterprise' : (saasUser?.plan || 'Starter')

  const getRequiredPlanForFeature = (featureId) => {
    if (featureId === 'audit-log') return 'Enterprise'
    const professionalFeatures = ['cashflow', 'financial-statement', 'debts', 'reimbursement', 'goals-assets', 'analytics']
    if (professionalFeatures.includes(featureId)) return 'Professional'
    return 'Starter'
  }

  const planHierarchy = { 'starter': 1, 'professional': 2, 'enterprise': 3 }
  const userRank = planHierarchy[activePlan.toLowerCase()] || 1

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden" onClick={closeSidebar} />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 z-50 flex flex-col shadow-xl
        lg:translate-x-0 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100 dark:border-gray-800">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-blue-500/20 flex-shrink-0">
            <Icons.TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-base text-gray-900 dark:text-white truncate leading-tight">
              {saasUser ? saasUser.companyName.split(' ')[0] : settings.companyShort}
            </h1>
            <p className="text-xs text-gray-400 truncate">SaaS FinReport</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {/* SaaS Master Administrator Gating */}
          {saasUser?.role === 'admin' && (
            <>
              <p className="px-4 py-1.5 text-[10px] font-extrabold text-blue-500 uppercase tracking-widest block">Platform Admin</p>
              <button
                onClick={() => handleNav('admin')}
                className={`sidebar-item w-full text-left flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all
                  ${currentPage === 'admin' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800/50'}`}
              >
                <Icons.ShieldAlert className="w-4.5 h-4.5 text-blue-500 flex-shrink-0" />
                <span>Admin Panel SaaS</span>
                {currentPage === 'admin' && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                )}
              </button>
              <div className="border-b border-gray-100 dark:border-gray-800/40 my-3 mx-2" />
            </>
          )}

          <p className="px-4 py-2 text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Menu Utama</p>
          {navItems.slice(0, 6).map(item => {
            const Icon = Icons[item.icon]
            const isActive = currentPage === item.id
            const reqPlan = getRequiredPlanForFeature(item.id)
            const reqRank = planHierarchy[reqPlan.toLowerCase()] || 1
            const isLocked = userRank < reqRank

            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`sidebar-item w-full text-left group flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${isActive ? 'active' : ''}`}
              >
                {Icon && <Icon className="w-4.5 h-4.5 flex-shrink-0" style={{ width: 18, height: 18 }} />}
                <span className="truncate">{item.label}</span>
                {isLocked ? (
                  <Icons.Lock className="ml-auto w-3.5 h-3.5 text-amber-500/80 group-hover:text-amber-500 transition-colors flex-shrink-0" />
                ) : isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                )}
              </button>
            )
          })}

          <div className="pt-3 pb-1">
            <p className="px-4 py-2 text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Manajemen</p>
          </div>
          {navItems.slice(6).map(item => {
            const Icon = Icons[item.icon]
            const isActive = currentPage === item.id
            const reqPlan = getRequiredPlanForFeature(item.id)
            const reqRank = planHierarchy[reqPlan.toLowerCase()] || 1
            const isLocked = userRank < reqRank

            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`sidebar-item w-full text-left group flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${isActive ? 'active' : ''}`}
              >
                {Icon && <Icon className="flex-shrink-0" style={{ width: 18, height: 18 }} />}
                <span className="truncate">{item.label}</span>
                {isLocked ? (
                  <Icons.Lock className="ml-auto w-3.5 h-3.5 text-amber-500/80 group-hover:text-amber-500 transition-colors flex-shrink-0" />
                ) : isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                )}
              </button>
            )
          })}

          {/* SaaS User Billing & Langganan (Normal Users only) */}
          {saasUser?.role !== 'admin' && saasUser?.email && (
            <>
              <div className="pt-3 pb-1">
                <p className="px-4 py-2 text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">SaaS Subscription</p>
              </div>
              <button
                onClick={() => handleNav('billing')}
                className={`sidebar-item w-full text-left flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all
                  ${currentPage === 'billing' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800/50'}`}
              >
                <Icons.CreditCard className="w-4.5 h-4.5 text-blue-500 flex-shrink-0" />
                <span>Langganan & Billing</span>
                {currentPage === 'billing' && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                )}
              </button>
            </>
          )}
        </nav>

        {/* Footer profile display */}
        <div className="px-4 py-4 border-t border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-gray-50 dark:bg-gray-800">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 uppercase">
              {saasUser ? saasUser.staffName.slice(0, 2) : settings.initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-gray-800 dark:text-white truncate block">
                {saasUser ? saasUser.staffName : settings.staffName}
              </p>
              <p className="text-[10px] text-gray-400 truncate block">
                {saasUser ? saasUser.companyName : settings.staffRole}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}