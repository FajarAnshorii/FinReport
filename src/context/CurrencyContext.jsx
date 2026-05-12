import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'

// ── Currency definitions ──────────────────────────────────────────────────────
export const CURRENCIES = [
  { code: 'IDR', name: 'Indonesian Rupiah',   symbol: 'Rp',  locale: 'id-ID', flag: '🇮🇩', decimals: 0 },
  { code: 'USD', name: 'US Dollar',           symbol: '$',   locale: 'en-US', flag: '🇺🇸', decimals: 0 },
  { code: 'EUR', name: 'Euro',                symbol: '€',   locale: 'de-DE', flag: '🇪🇺', decimals: 0 },
  { code: 'GBP', name: 'British Pound',       symbol: '£',   locale: 'en-GB', flag: '🇬🇧', decimals: 0 },
  { code: 'JPY', name: 'Japanese Yen',        symbol: '¥',   locale: 'ja-JP', flag: '🇯🇵', decimals: 0 },
  { code: 'SGD', name: 'Singapore Dollar',    symbol: 'S$',  locale: 'en-SG', flag: '🇸🇬', decimals: 0 },
  { code: 'MYR', name: 'Malaysian Ringgit',   symbol: 'RM',  locale: 'ms-MY', flag: '🇲🇾', decimals: 0 },
  { code: 'AUD', name: 'Australian Dollar',   symbol: 'A$',  locale: 'en-AU', flag: '🇦🇺', decimals: 0 },
  { code: 'CAD', name: 'Canadian Dollar',     symbol: 'C$',  locale: 'en-CA', flag: '🇨🇦', decimals: 0 },
  { code: 'CNY', name: 'Chinese Yuan',        symbol: '¥',   locale: 'zh-CN', flag: '🇨🇳', decimals: 0 },
  { code: 'KRW', name: 'South Korean Won',    symbol: '₩',   locale: 'ko-KR', flag: '🇰🇷', decimals: 0 },
  { code: 'THB', name: 'Thai Baht',           symbol: '฿',   locale: 'th-TH', flag: '🇹🇭', decimals: 0 },
  { code: 'PHP', name: 'Philippine Peso',     symbol: '₱',   locale: 'en-PH', flag: '🇵🇭', decimals: 0 },
  { code: 'VND', name: 'Vietnamese Dong',     symbol: '₫',   locale: 'vi-VN', flag: '🇻🇳', decimals: 0 },
  { code: 'INR', name: 'Indian Rupee',        symbol: '₹',   locale: 'en-IN', flag: '🇮🇳', decimals: 0 },
  { code: 'SAR', name: 'Saudi Riyal',         symbol: '﷼',   locale: 'ar-SA', flag: '🇸🇦', decimals: 0 },
  { code: 'AED', name: 'UAE Dirham',          symbol: 'د.إ', locale: 'ar-AE', flag: '🇦🇪', decimals: 0 },
  { code: 'CHF', name: 'Swiss Franc',         symbol: 'Fr',  locale: 'de-CH', flag: '🇨🇭', decimals: 0 },
]

// Approximate exchange rates relative to USD (for demo/display purposes)
export const EXCHANGE_RATES = {
  IDR: 16350,
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 149.5,
  SGD: 1.34,
  MYR: 4.72,
  AUD: 1.53,
  CAD: 1.36,
  CNY: 7.24,
  KRW: 1325,
  THB: 35.2,
  PHP: 56.8,
  VND: 24500,
  INR: 83.1,
  SAR: 3.75,
  AED: 3.67,
  CHF: 0.88,
}

const CurrencyContext = createContext()

export function CurrencyProvider({ children }) {
  const [currencyCode, setCurrencyCode] = useState(() => localStorage.getItem('finreport_currency') || 'IDR')
  const [rates, setRates] = useState(() => {
    try {
      const saved = localStorage.getItem('finreport_rates')
      return saved ? JSON.parse(saved) : EXCHANGE_RATES
    } catch {
      return EXCHANGE_RATES
    }
  })
  const [ratesLastUpdated, setRatesLastUpdated] = useState(() => {
    return localStorage.getItem('finreport_rates_updated') || 'Menggunakan kurs lokal cadangan'
  })

  useEffect(() => {
    localStorage.setItem('finreport_currency', currencyCode)
  }, [currencyCode])

  useEffect(() => {
    fetch('https://open.er-api.com/v6/latest/USD')
      .then(res => res.json())
      .then(data => {
        if (data && data.rates) {
          const merged = { ...EXCHANGE_RATES, ...data.rates }
          setRates(merged)
          localStorage.setItem('finreport_rates', JSON.stringify(merged))
          
          const dateStr = new Date(data.time_last_update_utc).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
          const statusText = `Kurs Aktif: Terakhir diperbarui ${dateStr}`
          setRatesLastUpdated(statusText)
          localStorage.setItem('finreport_rates_updated', statusText)
        }
      })
      .catch(err => {
        console.warn('API exchange rates failed, using cached rates:', err)
      })
  }, [])

  const currencyInfo = CURRENCIES.find(c => c.code === currencyCode) || CURRENCIES[0]

  // Convert a USD-base value to the active currency
  const convertAmount = useCallback((usdAmount) => {
    return usdAmount * (rates[currencyCode] || EXCHANGE_RATES[currencyCode] || 1)
  }, [currencyCode, rates])

  // Format a USD-base value as the active currency
  const formatCurrency = useCallback((usdAmount) => {
    const converted = usdAmount * (rates[currencyCode] || EXCHANGE_RATES[currencyCode] || 1)
    try {
      return new Intl.NumberFormat(currencyInfo.locale, {
        style: 'currency',
        currency: currencyCode,
        minimumFractionDigits: currencyInfo.decimals,
        maximumFractionDigits: currencyInfo.decimals,
      }).format(converted)
    } catch {
      return `${currencyInfo.symbol}${Math.round(converted).toLocaleString()}`
    }
  }, [currencyCode, currencyInfo, rates])

  // Format a raw value (already in active currency) — no conversion
  const formatRaw = useCallback((value) => {
    try {
      return new Intl.NumberFormat(currencyInfo.locale, {
        style: 'currency',
        currency: currencyCode,
        minimumFractionDigits: currencyInfo.decimals,
        maximumFractionDigits: currencyInfo.decimals,
      }).format(value)
    } catch {
      return `${currencyInfo.symbol}${Math.round(value).toLocaleString()}`
    }
  }, [currencyCode, currencyInfo])

  // Short format for chart axis (e.g. Rp16.3jt or $42k)
  const formatShort = useCallback((usdAmount) => {
    const value = usdAmount * (rates[currencyCode] || EXCHANGE_RATES[currencyCode] || 1)
    const sym = currencyInfo.symbol
    if (value >= 1_000_000_000) return `${sym}${(value / 1_000_000_000).toFixed(1)}B`
    if (value >= 1_000_000)     return `${sym}${(value / 1_000_000).toFixed(1)}M`
    if (value >= 1_000)         return `${sym}${(value / 1_000).toFixed(0)}K`
    return `${sym}${Math.round(value)}`
  }, [currencyCode, currencyInfo, rates])

  return (
    <CurrencyContext.Provider value={{
      currencyCode,
      setCurrencyCode,
      currencyInfo,
      convertAmount,
      formatCurrency,
      formatRaw,
      formatShort,
      currencies: CURRENCIES,
      exchangeRate: rates[currencyCode] || EXCHANGE_RATES[currencyCode] || 1,
      ratesLastUpdated
    }}>
      {children}
    </CurrencyContext.Provider>
  )
}

export function useCurrency() {
  return useContext(CurrencyContext)
}
