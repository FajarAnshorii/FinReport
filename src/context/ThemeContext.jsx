import React, { createContext, useContext, useState, useEffect } from 'react'

const ThemeContext = createContext()

export function ThemeProvider({ children }) {
  // Force darkMode to be ALWAYS true for a premium dark-only corporate interface
  const [darkMode] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    // Always force dark class for dark mode only styling
    root.classList.add('dark')
  }, [])

  // Keep toggleDarkMode as a safe empty function to prevent any import breakage in external components
  const toggleDarkMode = () => {}
  const toggleSidebar = () => setSidebarOpen(prev => !prev)
  const closeSidebar = () => setSidebarOpen(false)

  return (
    <ThemeContext.Provider value={{ darkMode, toggleDarkMode, sidebarOpen, toggleSidebar, closeSidebar }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}