import React, { useMemo } from 'react'
import * as Icons from 'lucide-react'
import { useData } from '../context/DataContext'
import { useCurrency } from '../context/CurrencyContext'
import { useSettings } from '../context/SettingsContext'

export default function FinancialStatement() {
  const { transactions } = useData()
  const { formatCurrency } = useCurrency()
  const { settings } = useSettings()

  const INCOME_CATEGORIES = ['Income', 'Sales Revenue', 'Consulting', 'Service Fee', 'Investment', 'Other Income']

  // ── Process Ledger Data ───────────────────────────────────────────────────
  const { totalRevenue, totalExpenses, netProfit, profitMargin, incomeItems, expenseItems } = useMemo(() => {
    const incomeMap = {}
    const expenseMap = {}

    transactions.forEach(t => {
      if (INCOME_CATEGORIES.includes(t.category)) {
        incomeMap[t.category] = (incomeMap[t.category] || 0) + t.amount
      } else {
        expenseMap[t.category] = (expenseMap[t.category] || 0) + t.amount
      }
    })

    const incomeItems = Object.entries(incomeMap).map(([label, value]) => ({ label, value }))
    const expenseItems = Object.entries(expenseMap).map(([label, value]) => ({ label, value }))

    const totalRevenue = incomeItems.reduce((s, i) => s + i.value, 0)
    const totalExpenses = expenseItems.reduce((s, i) => s + i.value, 0)
    const netProfit = totalRevenue - totalExpenses
    const profitMargin = totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : '0.0'

    return { totalRevenue, totalExpenses, netProfit, profitMargin, incomeItems, expenseItems }
  }, [transactions])

  const handlePrint = () => {
    window.print()
  }

  const currentDate = new Date().toLocaleDateString(settings.language === 'id' ? 'id-ID' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  return (
    <div className="p-4 lg:p-8 space-y-6 max-w-4xl mx-auto">
      {/* Print-specific style overrides */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          /* Hide all UI shell elements */
          aside, nav, header, .print\\:hidden, button, .btn-secondary, .btn-primary {
            display: none !important;
          }
          
          /* Remove sidebar indentation and main wrappers */
          .lg\\:ml-64, div[class*="lg:ml-64"] {
            margin-left: 0 !important;
            padding-left: 0 !important;
          }
          
          main, .flex-1 {
            padding: 0 !important;
            margin: 0 !important;
          }
          
          /* Reset backgrounds and colors */
          body, #root, html {
            background: #ffffff !important;
            color: #000000 !important;
          }
          
          /* Paper Card expansion */
          .bg-white, .dark\\:bg-gray-950 {
            background: #ffffff !important;
            color: #000000 !important;
            border: none !important;
            box-shadow: none !important;
            padding-top: 2rem !important; /* Push title down to prevent cutoff by browser header */
            padding-bottom: 0 !important;
            padding-left: 0 !important;
            padding-right: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
          }
          
          /* Adjust layout widths and reduce overall vertical gaps */
          .max-w-4xl {
            max-width: 100% !important;
            width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          
          .space-y-6, .space-y-10 {
            margin-top: 0 !important;
            margin-bottom: 0 !important;
          }
          
          /* Tighten vertical spacing between major sections */
          .space-y-10 > * + * {
            margin-top: 1.5rem !important;
          }
          
          /* Tighten table row padding on print */
          .py-4 {
            padding-top: 0.5rem !important;
            padding-bottom: 0.5rem !important;
          }
          
          /* Tighten margins of the statement title and metadata */
          .my-8 {
            margin-top: 1rem !important;
            margin-bottom: 1rem !important;
          }
          
          .mb-4 {
            margin-bottom: 0.5rem !important;
          }
          
          .pb-2 {
            padding-bottom: 0.25rem !important;
          }
          
          /* Tighten Net Profit card */
          .p-6, .mt-10 {
            padding: 1rem !important;
            margin-top: 1.5rem !important;
          }
          
          /* Tighten signature blocks to fit on single page */
          .mt-16 {
            margin-top: 1rem !important;
          }
          .pt-8 {
            padding-top: 0.5rem !important;
          }
          .mt-12 {
            margin-top: 0.5rem !important;
          }
          .pt-4 {
            padding-top: 0.25rem !important;
          }
          .mb-12 {
            margin-bottom: 1.25rem !important;
          }

          /* Force high-quality borders/lines on print */
          .border-b-2 {
            border-bottom: 2px solid #000000 !important;
          }
          .border-b {
            border-bottom: 1px solid #e5e7eb !important;
          }
          .divide-gray-100 > * + * {
            border-top-width: 1px !important;
            border-color: #f1f5f9 !important;
          }

          /* General print settings */
          @page {
            size: A4;
            margin: 15mm 15mm 15mm 15mm;
          }
        }
      `}} />

      {/* Action Header — Minimalist & Clean */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-5 print:hidden">
        <div>
          <h2 className="font-bold text-lg text-gray-900 dark:text-white">Laporan Keuangan Resmi</h2>
          <p className="text-xs text-gray-500 mt-0.5">Format Standar Akuntansi / Laba Rugi perusahaan</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 dark:bg-gray-800 dark:hover:bg-gray-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm"
          >
            <Icons.Printer className="w-3.5 h-3.5" /> Cetak Dokumen
          </button>
        </div>
      </div>

      {/* Official A4-Style Paper Container */}
      <div className="bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl p-8 lg:p-12 print:border-0 print:shadow-none print:p-0 font-sans relative overflow-hidden">
        
        {/* Subtle Classic Accounting Header Border */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-700 via-indigo-600 to-blue-800" />

        {/* Corporate Letterhead */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6 border-b-2 border-gray-900 dark:border-gray-100 pb-6">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white uppercase leading-none">
              {settings.companyName}
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 font-medium">
              {settings.address || 'Alamat Kantor Pusat Belum Diatur'}
            </p>
            {settings.website && (
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5 hover:underline font-mono">
                {settings.website}
              </p>
            )}
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Telp: {settings.phone || '-'}
            </p>
          </div>
          <div className="text-left md:text-right flex flex-col justify-between h-full">
            <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 rounded-xl px-4 py-2.5 inline-block md:self-end">
              <span className="text-[10px] font-bold text-blue-700 dark:text-blue-400 uppercase tracking-widest block">DOKUMEN RESMI</span>
              <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">LAPORAN LABA RUGI</span>
            </div>
            <div className="mt-4 text-xs text-gray-400 space-y-0.5">
              <p>Periode: <span className="font-semibold text-gray-800 dark:text-gray-200">Tahun Buku {new Date().getFullYear()}</span></p>
              <p>Mata Uang: <span className="font-semibold text-gray-800 dark:text-gray-200">{settings.language === 'id' ? 'Rupiah' : 'Active Currency'} ({settings.language === 'id' ? 'IDR' : 'USD'})</span></p>
              <p>Tanggal Cetak: <span className="font-semibold text-gray-800 dark:text-gray-200">{currentDate}</span></p>
            </div>
          </div>
        </div>

        {/* Statement Title & Meta */}
        <div className="text-center my-8">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white uppercase tracking-wider">
            LAPORAN LABA RUGI COMPREHENSIVE
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Untuk Periode yang Berakhir pada {currentDate}
          </p>
        </div>

        {/* Structured Ledger Table */}
        <div className="space-y-10">
          
          {/* 1. REVENUE SECTION */}
          <div>
            <h3 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider border-b-2 border-gray-200 dark:border-gray-800 pb-2 mb-4">
              I. PENDAPATAN OPERASIONAL (REVENUE)
            </h3>
            <div className="divide-y divide-gray-100 dark:divide-gray-900">
              {incomeItems.length === 0 ? (
                <p className="text-xs text-gray-400 italic py-4 pl-4">Belum ada rincian data pendapatan.</p>
              ) : (
                incomeItems.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-sm py-4 pl-4 text-gray-700 dark:text-gray-300 hover:bg-gray-50/50 dark:hover:bg-gray-900/10 transition-colors">
                    <span className="font-medium">{item.label}</span>
                    <span className="font-mono font-semibold text-gray-950 dark:text-gray-50">{formatCurrency(item.value)}</span>
                  </div>
                ))
              )}
              {/* Total Revenue */}
              <div className="flex justify-between items-center text-sm font-bold pt-4 mt-2 text-gray-900 dark:text-white">
                <span className="uppercase tracking-wide">TOTAL PENDAPATAN BERSIH</span>
                <span className="font-mono text-base border-b-2 border-gray-900 dark:border-gray-100 pb-1">
                  {formatCurrency(totalRevenue)}
                </span>
              </div>
            </div>
          </div>

          {/* 2. EXPENSES SECTION */}
          <div>
            <h3 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider border-b-2 border-gray-200 dark:border-gray-800 pb-2 mb-4">
              II. BEBAN OPERASIONAL (OPERATING EXPENSES)
            </h3>
            <div className="divide-y divide-gray-100 dark:divide-gray-900">
              {expenseItems.length === 0 ? (
                <p className="text-xs text-gray-400 italic py-4 pl-4">Belum ada rincian data beban.</p>
              ) : (
                expenseItems.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-sm py-4 pl-4 text-gray-700 dark:text-gray-300 hover:bg-gray-50/50 dark:hover:bg-gray-900/10 transition-colors">
                    <span className="font-medium">Beban {item.label}</span>
                    <span className="font-mono font-semibold text-red-600 dark:text-red-400">({formatCurrency(item.value)})</span>
                  </div>
                ))
              )}
              {/* Total Expenses */}
              <div className="flex justify-between items-center text-sm font-bold pt-4 mt-2 text-gray-900 dark:text-white">
                <span className="uppercase tracking-wide">TOTAL BEBAN OPERASIONAL</span>
                <span className="font-mono text-base text-red-600 dark:text-red-400 border-b-2 border-gray-900 dark:border-gray-100 pb-1">
                  ({formatCurrency(totalExpenses)})
                </span>
              </div>
            </div>
          </div>

          {/* 3. NET PROFIT SECTION */}
          <div className="bg-gray-50 dark:bg-gray-900/40 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 mt-10">
            <div className="flex justify-between items-center text-base font-extrabold text-gray-900 dark:text-white">
              <span className="uppercase tracking-wider">III. LABA / (RUGI) BERSIH</span>
              <div className="text-right">
                <span className={`font-mono text-xl block ${netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-red-600 dark:text-red-400 font-bold'}`}>
                  {netProfit >= 0 ? formatCurrency(netProfit) : `(${formatCurrency(Math.abs(netProfit))})`}
                </span>
                {/* Formal double underline under net profit */}
                <div className="h-0.5 w-full bg-current mt-1" />
                <div className="h-0.5 w-full bg-current mt-0.5" />
              </div>
            </div>
            <div className="flex justify-between items-center text-xs text-gray-500 mt-4 font-bold tracking-wider">
              <span>MARGIN LABA OPERASIONAL</span>
              <span className="font-mono bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-3 py-1 rounded-lg">
                {profitMargin}%
              </span>
            </div>
          </div>

        </div>

        {/* Corporate Signatures */}
        <div className="mt-16 pt-8 border-t border-dashed border-gray-300 dark:border-gray-700 grid grid-cols-2 gap-8 text-center text-xs">
          <div>
            <p className="text-gray-400 uppercase font-bold tracking-widest text-[9px] mb-12">Disetujui Oleh</p>
            <div className="w-24 h-px bg-gray-400 mx-auto mb-2" />
            <p className="font-semibold text-gray-800 dark:text-gray-200">Direktur Keuangan</p>
            <p className="text-gray-400">Management Officer</p>
          </div>
          <div>
            <p className="text-gray-400 uppercase font-bold tracking-widest text-[9px] mb-12">Disiapkan Oleh</p>
            <div className="w-24 h-px bg-gray-400 mx-auto mb-2" />
            <p className="font-semibold text-gray-800 dark:text-gray-200">{settings.staffName || 'Staff Keuangan'}</p>
            <p className="text-gray-400">{settings.staffRole || 'Admin'}</p>
          </div>
        </div>

        {/* Watermark/Footer */}
        <div className="mt-12 text-center text-[10px] text-gray-400 font-mono tracking-wider uppercase border-t border-gray-100 dark:border-gray-900 pt-4">
          Dokumen ini digenerate secara otomatis oleh {settings.companyShort || 'Sistem FinReport'} Financial System.
        </div>

      </div>
    </div>
  )
}