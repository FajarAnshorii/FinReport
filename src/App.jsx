import React, { useState, useEffect } from 'react'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import { DataProvider } from './context/DataContext'
import { CurrencyProvider } from './context/CurrencyContext'
import { SettingsProvider, useSettings } from './context/SettingsContext'
import { ActivityProvider } from './context/ActivityContext'
import * as Icons from 'lucide-react'

// App Pages Imports
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import IncomeReport from './pages/IncomeReport'
import ExpenseReport from './pages/ExpenseReport'
import CashFlow from './pages/CashFlow'
import FinancialStatement from './pages/FinancialStatement'
import Transactions from './pages/Transactions'
import Categories from './pages/Categories'
import Users from './pages/Users'
import Settings from './pages/Settings'
import Login from './pages/Login'
import DebtReceivables from './pages/DebtReceivables'
import Reimbursements from './pages/Reimbursements'
import GoalsAssets from './pages/GoalsAssets'
import Analytics from './pages/Analytics'
import AuditLog from './pages/AuditLog'

// SaaS Marketing & Payments Pages Imports
import LandingPage from './pages/LandingPage'
import AboutPage from './pages/AboutPage'
import FeaturesPage from './pages/FeaturesPage'
import PricingPage from './pages/PricingPage'
import Register from './pages/Register'
import Checkout from './pages/Checkout'
import PaymentSuccess from './pages/PaymentSuccess'
import PaymentFailed from './pages/PaymentFailed'
import BillingPage from './pages/BillingPage'
import AdminDashboard from './pages/AdminDashboard'

function PaywallPanel({ featureId, planRequired, setCurrentPage }) {
  const featuresDesc = {
    'cashflow': {
      title: 'AI Cash Flow Forecasting',
      desc: 'Proyeksikan arus kas bisnis Anda secara otomatis selama 1, 3, dan 6 bulan ke depan menggunakan kecerdasan buatan cerdas berbasis regresi run-rate akurat.',
    },
    'financial-statement': {
      title: 'Laba Rugi Standar Akuntansi (Format A4)',
      desc: 'Hasilkan dan cetak laporan laba rugi resmi berstandar akuntansi nasional dengan tata letak rapi berukuran kertas A4 siap cetak atau ekspor PDF.',
    },
    'debts': {
      title: 'Manajemen Utang & Piutang Usaha',
      desc: 'Pantau tagihan jatuh tempo pelanggan dan jadwal pembayaran cicilan vendor agar arus kas operasional Anda tetap sehat dan optimal.',
    },
    'reimbursement': {
      title: 'Modul Kas Kecil & Reimbursement Staf',
      desc: 'Kelola alur pengajuan klaim nota biaya operasional staf akuntansi secara digital, cepat, transparan, dan terstruktur.',
    },
    'goals-assets': {
      title: 'Target Tabungan & Depresiasi Aset',
      desc: 'Kelola perencanaan target dana cadangan perusahaan serta hitung depresiasi penyusutan aset tetap standar pajak secara otomatis.',
    },
    'analytics': {
      title: 'Analisis Rasio Likuiditas Cerdas',
      desc: 'Dapatkan visualisasi metrik kesehatan keuangan instan seperti Current Ratio, Quick Ratio, dan Debt-to-Equity Ratio bisnis Anda.',
    },
    'audit-log': {
      title: 'Audit Trail Log (Log Aktivitas Terbuka)',
      desc: 'Catat setiap aktivitas penambahan, pengeditan, dan penghapusan data secara historis demi kepatuhan audit internal dan keamanan database.',
    }
  }

  const info = featuresDesc[featureId] || { title: 'Fitur Premium', desc: 'Sederet modul analisis canggih yang dirancang untuk mempercepat pertumbuhan bisnis Anda.' }

  return (
    <div className="p-6 lg:p-10 min-h-[calc(100vh-80px)] flex items-center justify-center bg-gray-50 dark:bg-gray-950 transition-colors">
      <div className="max-w-md w-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden transition-all duration-300">
        {/* Background glow effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
        
        {/* Padlock icon with floating glow */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20 mx-auto mb-6 border border-white/10 animate-bounce">
          <Icons.Lock className="w-8 h-8 text-white" />
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-[10px] font-extrabold text-amber-600 dark:text-amber-400 uppercase tracking-widest mb-4">
          <Icons.Sparkles className="w-3 h-3" /> Membutuhkan Paket {planRequired}
        </span>

        <h3 className="text-xl font-extrabold text-gray-900 dark:text-white leading-snug mb-3">
          {info.title}
        </h3>
        
        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed mb-8">
          {info.desc}
        </p>

        <div className="space-y-3">
          <button
            onClick={() => setCurrentPage('billing')}
            className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-2xl shadow-lg shadow-blue-500/20 hover:scale-[1.01] active:scale-[0.99] transition-all"
          >
            Upgrade Paket Langganan Sekarang
          </button>
          
          <button
            onClick={() => setCurrentPage('dashboard')}
            className="w-full py-3 hover:bg-gray-50 dark:hover:bg-gray-800/40 text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 text-xs font-semibold rounded-2xl transition-all"
          >
            Kembali ke Dashboard Utama
          </button>
        </div>
      </div>
    </div>
  )
}

const getRequiredPlanForFeature = (featureId) => {
  if (featureId === 'audit-log') return 'Enterprise'
  
  const professionalFeatures = ['cashflow', 'financial-statement', 'debts', 'reimbursement', 'goals-assets', 'analytics']
  if (professionalFeatures.includes(featureId)) return 'Professional'
  
  return 'Starter'
}

function AppContent() {
  const [currentView, setCurrentView] = useState('landing') // landing, about, features, pricing, register, checkout, payment-success, payment-failed, app, login
  const [currentPage, setCurrentPage] = useState('dashboard') // dashboard sub-page inside the app view
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [saasUser, setSaasUser] = useState(null)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [demoMode, setDemoMode] = useState(false)
  const [demoTimeLeft, setDemoTimeLeft] = useState(60)
  const { sidebarOpen, closeSidebar } = useTheme()
  const { settings } = useSettings()

  // 1. Initialize SaaS Default Users & Load Active Session
  useEffect(() => {
    // Check if saas_users exists, if not seed it
    const savedUsers = localStorage.getItem('saas_users')
    if (!savedUsers) {
      const defaultUsers = [
        {
          id: 'USR-ADMIN',
          companyName: 'FinReport Enterprise',
          staffName: 'SaaS Super Admin',
          email: 'admin@finreport.com',
          password: 'demo1234',
          plan: 'Enterprise',
          billingCycle: 'yearly',
          price: 5990000,
          status: 'active',
          role: 'admin',
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 10 * 365 * 24 * 3600 * 1000).toISOString() // 10 years
        },
        {
          id: 'USR-PRO',
          companyName: 'CV. Berkah Pratama',
          staffName: 'Ahmad Akuntan',
          email: 'user@example.com',
          password: 'demo1234',
          plan: 'Professional',
          billingCycle: 'monthly',
          price: 299000,
          status: 'active',
          role: 'user',
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString() // 30 days
        },
        {
          id: 'USR-EXP',
          companyName: 'Toko Kelontong Sejahtera',
          staffName: 'Budi Kasir',
          email: 'expired@example.com',
          password: 'demo1234',
          plan: 'Starter',
          billingCycle: 'monthly',
          price: 149000,
          status: 'expired',
          role: 'user',
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString() // 1 day ago (expired)
        }
      ]
      localStorage.setItem('saas_users', JSON.stringify(defaultUsers))
    }

    // Load active session from localStorage
    const activeSession = localStorage.getItem('saas_current_user')
    const isDemoActive = localStorage.getItem('saas_demo_mode') === 'true'

    if (isDemoActive) {
      const demoStart = parseInt(localStorage.getItem('saas_demo_start_time') || '0')
      const isExpired = Date.now() - demoStart >= 60000
      if (isExpired) {
        localStorage.removeItem('saas_demo_mode')
        localStorage.removeItem('saas_demo_start_time')
        setDemoMode(false)
        setIsLoggedIn(false)
        setCurrentView('pricing')
        alert("⚠️ Masa uji coba demo gratis 1 menit Anda telah berakhir. Silakan pilih paket langganan Anda untuk melanjutkan.")
      } else {
        setDemoMode(true)
        setIsLoggedIn(true)
        setCurrentView('app')
      }
    } else if (activeSession) {
      try {
        const parsedUser = JSON.parse(activeSession)
        // Verify current status from saas_users DB to prevent bypasses
        const latestUsers = JSON.parse(localStorage.getItem('saas_users') || '[]')
        const verifiedUser = latestUsers.find(u => u.email.toLowerCase() === parsedUser.email.toLowerCase())
        
        if (verifiedUser && (verifiedUser.status === 'active' || verifiedUser.status === 'trial')) {
          setSaasUser(verifiedUser)
          setIsLoggedIn(true)
          setCurrentView('app')
          if (verifiedUser.role === 'admin') {
            setCurrentPage('admin')
          }
        } else if (verifiedUser && verifiedUser.status === 'pending_verification') {
          setSaasUser(verifiedUser)
          setIsLoggedIn(false)
          setCurrentView('checkout')
        } else {
          localStorage.removeItem('saas_current_user')
        }
      } catch (e) {
        console.error(e)
      }
    }
  }, [])

  // 1b. SaaS Subscription Real-Time Expiry Checker Engine
  useEffect(() => {
    if (!isLoggedIn || !saasUser || saasUser.role === 'admin' || demoMode) return

    const checkSubscriptionExpiry = () => {
      if (saasUser.expiresAt) {
        const expiryTime = new Date(saasUser.expiresAt).getTime()
        const now = Date.now()

        if (now >= expiryTime) {
          // Subscription has expired!
          const savedUsers = JSON.parse(localStorage.getItem('saas_users') || '[]')
          const updatedUsers = savedUsers.map(u => {
            if (u.email.toLowerCase() === saasUser.email.toLowerCase()) {
              return { ...u, status: 'expired' }
            }
            return u
          })
          localStorage.setItem('saas_users', JSON.stringify(updatedUsers))

          // Flag notice so Login.jsx can render the alert
          localStorage.setItem('saas_expired_notice', 'true')

          // Force logout session instantly
          localStorage.removeItem('saas_current_user')
          setSaasUser(null)
          setIsLoggedIn(false)
          setCurrentView('login')
        }
      }
    }

    checkSubscriptionExpiry()
    const expiryInterval = setInterval(checkSubscriptionExpiry, 5000)
    return () => clearInterval(expiryInterval)
  }, [isLoggedIn, saasUser, demoMode])

  // 2. Real-time active session timeout monitoring (Inactivity Auto Logout)
  useEffect(() => {
    const timeoutMin = parseFloat(settings.sessionTimeout)
    
    // If user is not logged in or timeout is disabled ('0' = Jangan Pernah Logout) or in demo mode, skip!
    if (!isLoggedIn || demoMode || !timeoutMin || timeoutMin === 0) return

    const timeoutMs = timeoutMin * 60 * 1000
    let timer

    const performAutoLogout = () => {
      handleLogout()
      alert(`Sesi Anda berakhir secara otomatis demi keamanan karena tidak ada aktivitas selama ${timeoutMin >= 1 ? `${timeoutMin} Menit` : `${Math.round(timeoutMin * 60)} Detik`}. Silakan login kembali.`)
    }

    const resetInactivityTimer = () => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(performAutoLogout, timeoutMs)
    }

    // Monitor these actions across the browser window
    const activityEvents = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click']
    activityEvents.forEach(evt => window.addEventListener(evt, resetInactivityTimer))

    resetInactivityTimer()

    return () => {
      if (timer) clearTimeout(timer)
      activityEvents.forEach(evt => window.removeEventListener(evt, resetInactivityTimer))
    }
  }, [isLoggedIn, settings.sessionTimeout, demoMode])

  // 3. SaaS Authentication Callback Handlers
  const handleLoginSuccess = (user, targetView) => {
    if (!user) {
      // Direct navigation callback
      setCurrentView(targetView)
      return
    }

    setSaasUser(user)
    if (targetView === 'checkout') {
      setSelectedPlan({
        id: user.plan,
        name: `${user.plan} Plan`,
        billingCycle: user.billingCycle,
        price: user.price
      })
      setCurrentView('checkout')
    } else if (targetView === 'pricing') {
      setSelectedPlan({
        id: user.plan,
        name: `${user.plan} Plan`,
        billingCycle: user.billingCycle,
        price: user.price
      })
      setCurrentView('pricing')
    } else if (targetView === 'app') {
      setIsLoggedIn(true)
      setCurrentView('app')
      if (user.role === 'admin') {
        setCurrentPage('admin')
      } else {
        setCurrentPage('dashboard')
      }
    }
  }

  const handleRegisterSuccess = (user) => {
    setSaasUser(user)
  }

  const handlePaymentSuccess = (user) => {
    setSaasUser(user)
    setIsLoggedIn(true)
    setCurrentPage('dashboard')
  }

  const handleLogout = () => {
    setSaasUser(null)
    setIsLoggedIn(false)
    setDemoMode(false)
    localStorage.removeItem('saas_current_user')
    localStorage.removeItem('saas_demo_mode')
    setCurrentView('landing')
    setCurrentPage('dashboard')
  }

  // 4. Render Internal App Pages
  const renderAppPage = () => {
    const activePlan = demoMode ? 'Enterprise' : (saasUser?.plan || 'Starter')
    const requiredPlan = getRequiredPlanForFeature(currentPage)
    
    const planHierarchy = { 'starter': 1, 'professional': 2, 'enterprise': 3 }
    const userRank = planHierarchy[activePlan.toLowerCase()] || 1
    const requiredRank = planHierarchy[requiredPlan.toLowerCase()] || 1

    if (userRank < requiredRank) {
      return (
        <PaywallPanel 
          featureId={currentPage} 
          planRequired={requiredPlan} 
          setCurrentPage={setCurrentPage} 
        />
      )
    }

    switch (currentPage) {
      case 'dashboard': return <Dashboard setCurrentPage={setCurrentPage} />
      case 'income': return <IncomeReport setCurrentPage={setCurrentPage} />
      case 'expense': return <ExpenseReport setCurrentPage={setCurrentPage} />
      case 'cashflow': return <CashFlow />
      case 'financial-statement': return <FinancialStatement />
      case 'transactions': return <Transactions />
      case 'categories': return <Categories />
      case 'users': return <Users />
      case 'debts': return <DebtReceivables />
      case 'reimbursement': return <Reimbursements />
      case 'goals-assets': return <GoalsAssets />
      case 'analytics': return <Analytics />
      case 'audit-log': return <AuditLog />
      case 'settings': return <Settings />
      case 'billing': return <div className="p-4 lg:p-6"><BillingPage loggedInUser={saasUser} setView={setCurrentView} onUpdateUser={setSaasUser} /></div>
      case 'admin': return saasUser?.role === 'admin' ? <AdminDashboard /> : <Dashboard setCurrentPage={setCurrentPage} />
      case 'login': handleLogout(); return null
      default: return <Dashboard setCurrentPage={setCurrentPage} />
    }
  }

  // 5. Setup Demo Mode Activator
  const triggerDemoMode = (active) => {
    if (active) {
      setDemoMode(true)
      setIsLoggedIn(true)
      localStorage.setItem('saas_demo_mode', 'true')
      localStorage.setItem('saas_demo_start_time', Date.now().toString())
      setDemoTimeLeft(60)
      setCurrentView('app')
      setCurrentPage('dashboard')
    } else {
      setDemoMode(false)
      setIsLoggedIn(false)
      localStorage.removeItem('saas_demo_mode')
      localStorage.removeItem('saas_demo_start_time')
      setCurrentView('landing')
    }
  }

  // 5.1 Demo Countdown Timer Effect
  useEffect(() => {
    if (!demoMode) return

    const demoStart = parseInt(localStorage.getItem('saas_demo_start_time') || Date.now().toString())
    
    const updateTimer = () => {
      const elapsed = Math.floor((Date.now() - demoStart) / 1000)
      const remaining = Math.max(0, 60 - elapsed)
      setDemoTimeLeft(remaining)

      if (remaining <= 0) {
        triggerDemoMode(false)
        setCurrentView('pricing')
        alert("⚠️ Masa uji coba demo gratis 1 menit Anda telah berakhir! Silakan pilih paket langganan Anda untuk mengaktifkan akses penuh tanpa batasan.")
      }
    }

    updateTimer() // run instantly
    const interval = setInterval(updateTimer, 1000)
    return () => clearInterval(interval)
  }, [demoMode])

  // 6. Router-based Views switcher
  const renderView = () => {
    switch (currentView) {
      case 'landing': 
        return <LandingPage setView={setCurrentView} setDemoMode={triggerDemoMode} />
      case 'about': 
        return <AboutPage setView={setCurrentView} />
      case 'features': 
        return <FeaturesPage setView={setCurrentView} />
      case 'pricing': 
        return <PricingPage setView={setCurrentView} setSelectedPlan={setSelectedPlan} />
      case 'register': 
        return <Register setView={setCurrentView} selectedPlan={selectedPlan} setSelectedPlan={setSelectedPlan} onRegisterSuccess={handleRegisterSuccess} />
      case 'checkout': 
        return <Checkout setView={setCurrentView} selectedPlan={selectedPlan} loggedInUser={saasUser} onPaymentSuccess={handlePaymentSuccess} />
      case 'payment-success': 
        return <PaymentSuccess setView={setCurrentView} />
      case 'payment-failed': 
        return <PaymentFailed setView={setCurrentView} />
      case 'login': 
        return <Login onLogin={handleLoginSuccess} />
      case 'app':
        // Render Internal Protected Dashboard Shell
        return (
          <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            {/* Sidebar */}
            {sidebarOpen && (
              <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden" onClick={closeSidebar} />
            )}
            <div className={`fixed top-0 left-0 h-full w-64 z-50 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
              <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
            </div>

            {/* Main Content */}
            <div className="lg:ml-64 min-h-screen flex flex-col">
              <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} onLogout={handleLogout} />
              <main className="flex-1 relative">
                {renderAppPage()}
              </main>
            </div>

            {/* Floating Watermark Banner for Demo Mode (Read-Only with Countdown) */}
            {demoMode && (
              <div className={`fixed bottom-6 right-6 z-[9999] text-white font-extrabold text-xs px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-2.5 border select-none transition-all duration-300
                ${demoTimeLeft <= 15 
                  ? 'bg-gradient-to-r from-red-600 to-amber-600 border-red-500 animate-pulse ring-4 ring-red-500/20' 
                  : 'bg-gradient-to-r from-slate-900 to-slate-950 border-slate-800'}`}>
                
                {demoTimeLeft <= 15 ? (
                  <Icons.Clock className="w-4 h-4 text-white animate-spin flex-shrink-0" />
                ) : (
                  <Icons.ShieldAlert className="w-4.5 h-4.5 text-blue-400 animate-pulse flex-shrink-0" />
                )}
                
                <div className="flex flex-col text-left">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none">Uji Coba Demo Gratis</span>
                  <span className="text-xs font-black font-mono mt-0.5">
                    Sisa Waktu: 00:{String(demoTimeLeft).padStart(2, '0')}
                  </span>
                </div>

                <button 
                  onClick={() => {
                    triggerDemoMode(false)
                    setCurrentView('pricing')
                  }}
                  className={`px-3 py-1.5 rounded-xl transition-colors font-bold text-[10px] uppercase ml-2 shadow-sm
                    ${demoTimeLeft <= 15 
                      ? 'bg-white text-red-600 hover:bg-slate-100' 
                      : 'bg-blue-600 hover:bg-blue-500 text-white'}`}
                >
                  Mulai Langganan
                </button>
              </div>
            )}
          </div>
        )
      default:
        return <LandingPage setView={setCurrentView} setDemoMode={triggerDemoMode} />
    }
  }

  return renderView()
}

export default function App() {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <ActivityProvider>
          <CurrencyProvider>
            <DataProvider>
              <AppContent />
            </DataProvider>
          </CurrencyProvider>
        </ActivityProvider>
      </SettingsProvider>
    </ThemeProvider>
  )
}