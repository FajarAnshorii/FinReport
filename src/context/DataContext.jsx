import React, { createContext, useContext, useState, useEffect } from 'react'
import { transactions as initialTransactions, categoriesData as initialCategories, staffData as initialStaff } from '../data/mockData'

const DataContext = createContext()

const loadInitialState = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch (e) {
    console.error(`Error loading ${key}`, e)
    return fallback
  }
}

const getUserKey = (baseKey, email) => {
  const cleanEmail = (email || 'default').replace(/[^a-zA-Z0-9]/g, '_')
  return `${baseKey}_${cleanEmail}`
}

const getFallbackForUser = (email, baseKey, mockFallback) => {
  const lowerEmail = (email || '').toLowerCase()
  const isSpecialAccount = lowerEmail === 'demo_user' || lowerEmail === 'user@example.com' || lowerEmail === 'admin@finreport.com' || lowerEmail === 'expired@example.com'
  
  if (isSpecialAccount) {
    return mockFallback
  }
  
  // Standard categories are always useful to populate for new users so they have category options out of the box!
  if (baseKey === 'categories') {
    return mockFallback
  }
  
  return []
}

export function DataProvider({ children }) {
  // Helper to determine the initial active session on component mount
  const getInitialUserEmail = () => {
    try {
      const demoActive = localStorage.getItem('saas_demo_mode') === 'true'
      if (demoActive) return 'demo_user'
      const cur = localStorage.getItem('saas_current_user')
      if (cur) return JSON.parse(cur).email || 'default'
    } catch (e) {}
    return 'default'
  }

  const [currentUserEmail, setCurrentUserEmail] = useState(getInitialUserEmail)

  const [transactions, setTransactions] = useState(() => {
    const initialEmail = getInitialUserEmail()
    return loadInitialState(getUserKey('finreport_transactions', initialEmail), getFallbackForUser(initialEmail, 'transactions', initialTransactions))
  })
  const [categories, setCategories] = useState(() => {
    const initialEmail = getInitialUserEmail()
    return loadInitialState(getUserKey('finreport_categories', initialEmail), getFallbackForUser(initialEmail, 'categories', initialCategories))
  })
  const [staff, setStaff] = useState(() => {
    const initialEmail = getInitialUserEmail()
    return loadInitialState(getUserKey('finreport_staff', initialEmail), getFallbackForUser(initialEmail, 'staff', initialStaff))
  })
  const [reimbursements, setReimbursements] = useState(() => {
    const initialEmail = getInitialUserEmail()
    return loadInitialState(getUserKey('finreport_reimbursements', initialEmail), [])
  })
  const [savingsGoals, setSavingsGoals] = useState(() => {
    const initialEmail = getInitialUserEmail()
    return loadInitialState(getUserKey('finreport_savings_goals', initialEmail), [])
  })
  const [fixedAssets, setFixedAssets] = useState(() => {
    const initialEmail = getInitialUserEmail()
    return loadInitialState(getUserKey('finreport_fixed_assets', initialEmail), [])
  })
  
  const [filters, setFilters] = useState({ dateRange: 'all', category: 'all', status: 'all', search: '' })

  // 1. Dynamic User Session Monitor & State Auto-reloader
  useEffect(() => {
    const checkUserInterval = setInterval(() => {
      let currentEmail = 'default'
      try {
        const demoActive = localStorage.getItem('saas_demo_mode') === 'true'
        if (demoActive) {
          currentEmail = 'demo_user'
        } else {
          const cur = localStorage.getItem('saas_current_user')
          if (cur) {
            currentEmail = JSON.parse(cur).email || 'default'
          }
        }
      } catch (e) {}

      if (currentEmail !== currentUserEmail) {
        setCurrentUserEmail(currentEmail)
      }
    }, 300)

    return () => clearInterval(checkUserInterval)
  }, [currentUserEmail])

  // 2. State Reloader: Reload data arrays whenever the active user changes
  useEffect(() => {
    const txKey = getUserKey('finreport_transactions', currentUserEmail)
    const catKey = getUserKey('finreport_categories', currentUserEmail)
    const staffKey = getUserKey('finreport_staff', currentUserEmail)
    const reimbKey = getUserKey('finreport_reimbursements', currentUserEmail)
    const goalKey = getUserKey('finreport_savings_goals', currentUserEmail)
    const assetKey = getUserKey('finreport_fixed_assets', currentUserEmail)

    setTransactions(loadInitialState(txKey, getFallbackForUser(currentUserEmail, 'transactions', initialTransactions)))
    setCategories(loadInitialState(catKey, getFallbackForUser(currentUserEmail, 'categories', initialCategories)))
    setStaff(loadInitialState(staffKey, getFallbackForUser(currentUserEmail, 'staff', initialStaff)))
    setReimbursements(loadInitialState(reimbKey, []))
    setSavingsGoals(loadInitialState(goalKey, []))
    setFixedAssets(loadInitialState(assetKey, []))
  }, [currentUserEmail])

  // 3. User-specific Auto-Saves
  useEffect(() => {
    const txKey = getUserKey('finreport_transactions', currentUserEmail)
    localStorage.setItem(txKey, JSON.stringify(transactions))
  }, [transactions, currentUserEmail])

  useEffect(() => {
    const catKey = getUserKey('finreport_categories', currentUserEmail)
    localStorage.setItem(catKey, JSON.stringify(categories))
  }, [categories, currentUserEmail])

  useEffect(() => {
    const staffKey = getUserKey('finreport_staff', currentUserEmail)
    localStorage.setItem(staffKey, JSON.stringify(staff))
  }, [staff, currentUserEmail])

  useEffect(() => {
    const reimbKey = getUserKey('finreport_reimbursements', currentUserEmail)
    localStorage.setItem(reimbKey, JSON.stringify(reimbursements))
  }, [reimbursements, currentUserEmail])

  useEffect(() => {
    const goalKey = getUserKey('finreport_savings_goals', currentUserEmail)
    localStorage.setItem(goalKey, JSON.stringify(savingsGoals))
  }, [savingsGoals, currentUserEmail])

  useEffect(() => {
    const assetKey = getUserKey('finreport_fixed_assets', currentUserEmail)
    localStorage.setItem(assetKey, JSON.stringify(fixedAssets))
  }, [fixedAssets, currentUserEmail])

  const checkDemo = () => {
    if (localStorage.getItem('saas_demo_mode') === 'true') {
      alert("Tindakan Dinonaktifkan di Mode Demo (Read-Only). Silakan aktifkan paket langganan Anda untuk mulai mencatat keuangan!")
      return true
    }
    return false
  }

  // Transaction CRUD
  const addTransaction = (tx) => {
    if (checkDemo()) return
    const newTx = { ...tx, id: `TXN-${String(transactions.length + 1).padStart(3, '0')}` }
    setTransactions(prev => [newTx, ...prev])
  }

  const updateTransaction = (id, updates) => {
    if (checkDemo()) return
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t))
  }

  const deleteTransaction = (id) => {
    if (checkDemo()) return
    setTransactions(prev => prev.filter(t => t.id !== id))
  }

  // Category CRUD
  const addCategory = (cat) => {
    if (checkDemo()) return
    const newCat = { ...cat, id: categories.length + 1, budgetLimit: cat.budgetLimit || 0, transactions: 0, total: 0 }
    setCategories(prev => [...prev, newCat])
  }

  const updateCategory = (id, updates) => {
    if (checkDemo()) return
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c))
  }

  const deleteCategory = (id) => {
    if (checkDemo()) return
    setCategories(prev => prev.filter(c => c.id !== id))
  }

  // Staff CRUD
  const addStaff = (member) => {
    if (checkDemo()) return
    const newStaff = { ...member, id: staff.length + 1, avatar: member.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) }
    setStaff(prev => [...prev, newStaff])
  }

  const updateStaff = (id, updates) => {
    if (checkDemo()) return
    setStaff(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s))
  }

  const deleteStaff = (id) => {
    if (checkDemo()) return
    setStaff(prev => prev.filter(s => s.id !== id))
  }

  // Reimbursements CRUD
  const addReimbursement = (claim) => {
    if (checkDemo()) return
    const newClaim = {
      ...claim,
      id: `REIM-${Date.now().toString().slice(-4)}`,
      createdAt: new Date().toISOString().split('T')[0],
      status: claim.status || 'Pending'
    }
    setReimbursements(prev => [newClaim, ...prev])
  }

  const updateReimbursement = (id, updates) => {
    if (checkDemo()) return
    setReimbursements(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r))
  }

  const deleteReimbursement = (id) => {
    if (checkDemo()) return
    setReimbursements(prev => prev.filter(r => r.id !== id))
  }

  // Savings Goals CRUD
  const addSavingsGoal = (goal) => {
    if (checkDemo()) return
    const newGoal = {
      ...goal,
      id: `GOL-${Date.now().toString().slice(-4)}`,
      current: goal.current || 0
    }
    setSavingsGoals(prev => [newGoal, ...prev])
  }

  const updateSavingsGoal = (id, updates) => {
    if (checkDemo()) return
    setSavingsGoals(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g))
  }

  const deleteSavingsGoal = (id) => {
    if (checkDemo()) return
    setSavingsGoals(prev => prev.filter(g => g.id !== id))
  }

  // Fixed Assets CRUD
  const addFixedAsset = (asset) => {
    if (checkDemo()) return
    const newAsset = {
      ...asset,
      id: `AST-${Date.now().toString().slice(-4)}`
    }
    setFixedAssets(prev => [newAsset, ...prev])
  }

  const updateFixedAsset = (id, updates) => {
    if (checkDemo()) return
    setFixedAssets(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a))
  }

  const deleteFixedAsset = (id) => {
    if (checkDemo()) return
    setFixedAssets(prev => prev.filter(a => a.id !== id))
  }

  const filteredTransactions = transactions.filter(t => {
    if (filters.search && !t.description.toLowerCase().includes(filters.search.toLowerCase()) && !t.id.toLowerCase().includes(filters.search)) return false
    if (filters.category !== 'all' && t.category !== filters.category) return false
    if (filters.status !== 'all' && t.status !== filters.status) return false
    return true
  })

  return (
    <DataContext.Provider value={{
      transactions, filteredTransactions, addTransaction, updateTransaction, deleteTransaction,
      categories, addCategory, updateCategory, deleteCategory,
      staff, addStaff, updateStaff, deleteStaff,
      reimbursements, addReimbursement, updateReimbursement, deleteReimbursement,
      savingsGoals, addSavingsGoal, updateSavingsGoal, deleteSavingsGoal,
      fixedAssets, addFixedAsset, updateFixedAsset, deleteFixedAsset,
      filters, setFilters
    }}>
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  return useContext(DataContext)
}