import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'

const SettingsContext = createContext()

const DEFAULT = {
  // Company / General
  companyName:      'PT. FinReport Indonesia',
  companyShort:     'FinReport',
  email:            'finance@finreport.com',
  phone:            '+62 21 1234 5678',
  address:          'Jl. Sudirman No. 1, Jakarta Pusat',
  website:          'https://finreport.co.id',
  dateFormat:       'DD/MM/YYYY',
  timezone:         'Asia/Jakarta',
  fiscalYearStart:  'January',
  language:         'id',

  // Profile / Staff
  staffName:        'Finance Staff',
  staffRole:        'Admin',
  staffEmail:       'finance@company.com',
  staffInitials:    'FS',

  // Notifications
  emailNotifications: true,
  smsAlerts:          false,
  transactionAlerts:  true,
  monthlyReport:      true,
  pendingReminder:    true,
  loginAlert:         false,

  // Security
  password:        'demo1234',
  twoFactor:       false,
  sessionTimeout:  '30',
  ipWhitelist:     false,
  whitelistIPs:    '192.168.1.1, 103.22.41.22',

  // Appearance
  compactMode:     false,
  fontSize:        'medium',
  accentColor:     '#3b82f6',
}

const loadInitialState = () => {
  try {
    const saved = localStorage.getItem('finreport_settings')
    return saved ? { ...DEFAULT, ...JSON.parse(saved) } : DEFAULT
  } catch (e) {
    return DEFAULT
  }
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(loadInitialState)

  useEffect(() => {
    localStorage.setItem('finreport_settings', JSON.stringify(settings))
  }, [settings])

  const updateSettings = useCallback((partial) => {
    setSettings(prev => ({ ...prev, ...partial }))
  }, [])

  // Derive initials from staffName automatically
  const initials = settings.staffName
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  // Derive short company name: skip PT./CV./etc prefixes, take first real word
  const words = settings.companyName.split(' ').filter(w => w.length > 0)
  const skipPrefixes = ['pt.','cv.','pt','cv','tbk.','tbk']
  const meaningfulWords = words.filter(w => !skipPrefixes.includes(w.toLowerCase()))
  const companyShort = meaningfulWords.length > 0
    ? meaningfulWords.slice(0, 2).join(' ')
    : settings.companyName.slice(0, 10)

  return (
    <SettingsContext.Provider value={{ settings: { ...settings, initials, companyShort }, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  return useContext(SettingsContext)
}
