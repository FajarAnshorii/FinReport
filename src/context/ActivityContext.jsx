import React, { createContext, useContext, useState, useEffect } from 'react'

const ActivityContext = createContext()

export function ActivityProvider({ children }) {
  const [activities, setActivities] = useState(() => {
    try {
      const saved = localStorage.getItem('finreport_activities')
      if (saved) return JSON.parse(saved)
    } catch (e) {
      console.error('Failed to parse activities:', e)
    }
    // Default initial logs
    return [
      { id: 'LOG-001', timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(), action: 'LOGIN_SUCCESS', details: 'Sesi login berhasil diverifikasi demi keamanan', user: 'Finance Staff', ip: '182.253.140.22' },
      { id: 'LOG-002', timestamp: new Date(Date.now() - 1000 * 60 * 65).toISOString(), action: 'BUDGET_UPDATE', details: 'Menerapkan anggaran pengeringan utilitas sebesar Rp5.000.000', user: 'Finance Staff', ip: '182.253.140.22' }
    ]
  })

  useEffect(() => {
    localStorage.setItem('finreport_activities', JSON.stringify(activities))
  }, [activities])

  const logActivity = (action, details, user = 'Finance Staff') => {
    const newLog = {
      id: `LOG-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString(),
      action,
      details,
      user,
      ip: '182.253.140.22' // Standard secure client-side proxy representation
    }
    setActivities(prev => [newLog, ...prev])
  }

  const clearLogs = () => {
    setActivities([])
  }

  return (
    <ActivityContext.Provider value={{ activities, logActivity, clearLogs }}>
      {children}
    </ActivityContext.Provider>
  )
}

export function useActivity() {
  const context = useContext(ActivityContext)
  if (!context) throw new Error('useActivity must be used within an ActivityProvider')
  return context
}
