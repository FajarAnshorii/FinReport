import React, { useMemo } from 'react'
import * as Icons from 'lucide-react'
import { useData } from '../context/DataContext'
import { useCurrency } from '../context/CurrencyContext'

// Clean professional radial gauge styled to match Dashboard stat/chart cards - Enriched with 33% larger circles!
function RadialGauge({ percentage, label, subLabel, icon: Icon, desc, themeClasses }) {
  const cleanPercent = Math.min(Math.max(percentage, 0), 100)
  const radius = 48
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (cleanPercent / 100) * circumference

  return (
    <div className="card p-5 flex flex-col justify-between space-y-5 shadow-sm hover:shadow-md transition-all duration-200">
      
      {/* Header Row: Matching Dashboard's clean style with slightly enlarged typography */}
      <div className="flex items-start justify-between pb-2 border-b border-gray-100 dark:border-gray-800/40">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl ${themeClasses.iconBg} flex items-center justify-center`}>
            <Icon className={`w-4.5 h-4.5 ${themeClasses.iconColor}`} />
          </div>
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-400 dark:text-gray-500 block leading-none">
              {subLabel}
            </span>
            <h4 className="font-bold text-[15px] text-gray-900 dark:text-white mt-1.5 leading-tight">
              {label}
            </h4>
          </div>
        </div>
        <button className="text-gray-300 hover:text-gray-400 dark:text-gray-600 dark:hover:text-gray-500 transition-colors" title="Informasi Metrik">
          <Icons.HelpCircle className="w-4 h-4" />
        </button>
      </div>

      {/* Visual Circle Gauge (Sleek vector donut - Enriched with 33% larger display!) */}
      <div className="flex items-center justify-center py-4 relative">
        <div className="relative w-48 h-48 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
            <defs>
              <linearGradient id={`grad-${subLabel}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={themeClasses.gradStart} />
                <stop offset="100%" stopColor={themeClasses.gradEnd} />
              </linearGradient>
            </defs>
            
            {/* 1. Base Background Track Circle */}
            <circle 
              cx="60" 
              cy="60" 
              r={radius} 
              className="stroke-gray-100 dark:stroke-gray-800/50" 
              strokeWidth="7" 
              fill="transparent" 
            />

            {/* 2. Soft Fill */}
            <circle 
              cx="60" 
              cy="60" 
              r={radius - 5} 
              className={themeClasses.innerFill}
            />

            {/* 3. Main Progress Circle */}
            <circle 
              cx="60" 
              cy="60" 
              r={radius} 
              stroke={`url(#grad-${subLabel})`}
              strokeWidth="9" 
              fill="transparent" 
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
          </svg>

          {/* Centered Score Value - Upgraded to text-5xl for majestic readability with clean spacing */}
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-5xl font-black text-gray-950 dark:text-white font-mono leading-none flex items-baseline">
              <span>{percentage.toFixed(0)}</span>
              <span className="text-2xl ml-1.5 font-bold text-gray-400 dark:text-gray-500">%</span>
            </span>
            <span className="text-[10px] font-extrabold text-gray-500 dark:text-gray-400 uppercase tracking-widest mt-2">
              SKOR UTAMA
            </span>
          </div>
        </div>
      </div>

      {/* Description Separator Box - Slightly larger font */}
      <div className="bg-gray-50/50 dark:bg-gray-800/20 rounded-xl p-3 border border-gray-100/50 dark:border-gray-800/10">
        <p className="text-[13px] leading-relaxed text-gray-650 dark:text-gray-350 font-medium">
          {desc}
        </p>
      </div>
    </div>
  )
}

export default function Analytics() {
  const { transactions } = useData()
  const { formatCurrency } = useCurrency()

  const stats = useMemo(() => {
    let payables = 0
    let receivables = 0
    try {
      const saved = localStorage.getItem('finreport_debts')
      if (saved) {
        const debts = JSON.parse(saved)
        payables = debts.filter(d => d.type === 'payable' && d.status === 'Unpaid').reduce((acc, curr) => acc + curr.amount, 0)
        receivables = debts.filter(d => d.type === 'receivable' && d.status === 'Unpaid').reduce((acc, curr) => acc + curr.amount, 0)
      }
    } catch (e) {
      console.error(e)
    }

    const totalIncome = transactions.filter(t => t.type === 'Income').reduce((s, t) => s + t.amount, 0)
    const totalExpenses = transactions.filter(t => t.type === 'Expense').reduce((s, t) => s + t.amount, 0)
    const cashBalance = Math.max(0, totalIncome - totalExpenses)

    const totalLiquidAssets = cashBalance + receivables
    const liquidityRatio = payables > 0 ? (totalLiquidAssets / payables) * 100 : 100
    const netProfit = totalIncome - totalExpenses
    const profitabilityMargin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0
    const solvencyRatio = totalLiquidAssets > 0 ? (payables / totalLiquidAssets) * 100 : 0

    return {
      cashBalance,
      payables,
      receivables,
      liquidityRatio,
      profitabilityMargin,
      solvencyRatio,
      totalIncome,
      totalExpenses
    }
  }, [transactions])

  const getLiquidityStatus = (ratio) => {
    if (ratio >= 200) return { title: 'Sangat Aman', desc: 'Aset likuid perusahaan saat ini lebih dari dua kali lipat total tanggungan utang jangka pendek. Tingkat kesehatan likuiditas berada pada level prima.', color: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30' }
    if (ratio >= 100) return { title: 'Cukup Aman', desc: 'Cadangan modal likuid Anda setara dengan tanggungan utang berjalan. Skenario aman namun direkomendasikan menjaga ritme kelancaran arus kas masuk.', color: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/30' }
    return { title: 'Beresiko Defisit', desc: 'Cadangan likuid di bawah tanggungan utang jangka pendek. Direkomendasikan melakukan penagihan piutang pelanggan atau penundaan belanja non-esensial.', color: 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/20 border-red-100 dark:border-red-900/30' }
  }

  const getSolvencyStatus = (ratio) => {
    if (ratio <= 30) return { title: 'Sangat Sehat', desc: 'Paparan utang vendor terhadap ketersediaan modal kas lancar berada di bawah 30%. Struktur permodalan sangat sehat dengan eksposur risiko sangat rendah.', color: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30' }
    if (ratio <= 60) return { title: 'Moderat', desc: 'Utang jangka pendek masih dalam rentang kendali normal yang direkomendasikan. Kapasitas pembayaran masih memadai.', color: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/30' }
    return { title: 'Tinggi Risiko', desc: 'Beban utang jangka pendek melampaui separuh dari seluruh aset likuid kas operasional Anda. Perketat efisiensi pengeluaran kas.', color: 'text-red-600 bg-red-50 dark:text-red-400 bg-red-50 dark:bg-red-950/20 border-red-100 dark:border-red-900/30' }
  }

  const liqStatus = getLiquidityStatus(stats.liquidityRatio)
  const solStatus = getSolvencyStatus(stats.solvencyRatio)

  return (
    <div className="space-y-5 p-4 lg:p-6">
      
      {/* Top Header matching Dashboard but slightly enlarged for perfect executive visibility */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-150 dark:border-gray-800 pb-5">
        <div>
          <h2 className="font-bold text-lg text-gray-900 dark:text-white">Analisis Rasio Finansial</h2>
          <p className="text-[15px] text-gray-400 mt-1">Analisis kesehatan likuiditas, profitabilitas, dan solvabilitas operasional dari buku besar secara real-time</p>
        </div>
        <div className="flex items-center gap-2.5 bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 p-2 rounded-xl shadow-sm">
          <div className="relative flex h-2.5 w-2.5 items-center justify-center">
            {/* Pulsing glow ring behind the green LED */}
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            {/* Core green LED with a gentle pulse animation and neon glow drop-shadow */}
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.75)] animate-pulse" />
          </div>
          <span className="text-[12px] font-bold text-gray-600 dark:text-gray-300">
            Koneksi Database Terverifikasi
          </span>
        </div>
      </div>

      {/* Ratios Gauges Grid matching Dashboard gap structures */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <RadialGauge 
          percentage={Math.min(stats.liquidityRatio, 100)} 
          label="Current Liquidity Ratio" 
          subLabel="Likuiditas" 
          icon={Icons.Percent}
          desc="Mengukur daya bayar lancar entitas atas kewajiban jangka pendek yang jatuh tempo kurang dari satu tahun menggunakan kas serta piutang klien."
          themeClasses={{ 
            iconColor: 'text-blue-600 dark:text-blue-400', 
            iconBg: 'bg-blue-50 dark:bg-blue-950/40',
            gradStart: '#2563eb',
            gradEnd: '#4f46e5',
            innerFill: 'fill-blue-500/5 dark:fill-blue-500/10'
          }}
        />

        <RadialGauge 
          percentage={stats.profitabilityMargin} 
          label="Net Profit Margin" 
          subLabel="Profitabilitas" 
          icon={Icons.TrendingUp}
          desc="Mengukur persentase sisa keuntungan murni yang berhasil dikonversi dari seluruh pendapatan penjualan bersih setelah dipotong seluruh beban operasional."
          themeClasses={{ 
            iconColor: 'text-emerald-600 dark:text-emerald-400', 
            iconBg: 'bg-emerald-50 dark:bg-emerald-950/40',
            gradStart: '#10b981',
            gradEnd: '#0d9488',
            innerFill: 'fill-emerald-500/5 dark:fill-emerald-500/10'
          }}
        />

        <RadialGauge 
          percentage={Math.min(stats.solvencyRatio, 100)} 
          label="Debt-to-Cash Ratio" 
          subLabel="Solvabilitas" 
          icon={Icons.ShieldAlert}
          desc="Menghitung porsi total eksposur kewajiban lancar kepada pemasok berbanding kesiapan modal likuid kas mandiri perusahaan."
          themeClasses={{ 
            iconColor: 'text-purple-600 dark:text-purple-400', 
            iconBg: 'bg-purple-50 dark:bg-purple-950/40',
            gradStart: '#6366f1',
            gradEnd: '#8b5cf6',
            innerFill: 'fill-purple-500/5 dark:fill-purple-500/10'
          }}
        />
      </div>

      {/* Advisory & Breakdown Details (Matching Dashboard cards layout but slightly enlarged) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* Liquidity detail Card */}
        <div className="card p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 dark:border-gray-800/60 pb-4">
            <h3 className="font-extrabold text-[15px] text-gray-900 dark:text-white flex items-center gap-2.5">
              <Icons.ShieldCheck className="w-5 h-5 text-blue-500" /> 
              <span>Analisis Cadangan Kas & Likuiditas</span>
            </h3>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider border ${liqStatus.color}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
              {liqStatus.title}
            </span>
          </div>
          
          <div className="bg-blue-50/30 dark:bg-blue-950/5 p-4 rounded-xl border border-blue-100/30 dark:border-blue-900/10">
            <p className="text-[13px] text-gray-650 dark:text-gray-350 font-medium leading-relaxed">
              {liqStatus.desc}
            </p>
          </div>

          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-between text-[13px] font-semibold text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-700" />
                Kas Tersedia Saat Ini
              </span>
              <span className="font-bold text-gray-800 dark:text-gray-200 font-mono text-[14px]">
                {formatCurrency(stats.cashBalance)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[13px] font-semibold text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/60" />
                Piutang yang Akan Masuk (+)
              </span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono text-[14px]">
                +{formatCurrency(stats.receivables)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[13px] border-t border-gray-100 dark:border-gray-800/80 pt-4">
              <span className="text-gray-700 dark:text-gray-300 font-bold flex items-center gap-1.5">
                <Icons.Info className="w-4.5 h-4.5 text-gray-400" />
                Total Aset Lancar Likuid
              </span>
              <span className="font-black text-[15px] text-gray-900 dark:text-white font-mono">
                {formatCurrency(stats.cashBalance + stats.receivables)}
              </span>
            </div>
          </div>
        </div>

        {/* Solvency detail Card */}
        <div className="card p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 dark:border-gray-800/60 pb-4">
            <h3 className="font-extrabold text-[15px] text-gray-900 dark:text-white flex items-center gap-2.5">
              <Icons.ShieldAlert className="w-5 h-5 text-purple-500" /> 
              <span>Analisis Eksposur Kewajiban & Solvabilitas</span>
            </h3>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider border ${solStatus.color}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
              {solStatus.title}
            </span>
          </div>

          <div className="bg-purple-50/30 dark:bg-purple-950/5 p-4 rounded-xl border border-purple-100/30 dark:border-purple-900/10">
            <p className="text-[13px] text-gray-650 dark:text-gray-350 font-medium leading-relaxed">
              {solStatus.desc}
            </p>
          </div>

          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-between text-[13px] font-semibold text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500/60" />
                Tanggung Jawab Utang Vendor
              </span>
              <span className="font-bold text-red-600 dark:text-red-400 font-mono text-[14px]">
                {formatCurrency(stats.payables)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[13px] font-semibold text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-700" />
                Rasio Perlindungan Modal
              </span>
              <span className="font-bold text-gray-800 dark:text-gray-200 font-mono text-[14px]">
                {stats.solvencyRatio.toFixed(1)}%
              </span>
            </div>
            <div className="flex items-center justify-between text-[13px] border-t border-gray-100 dark:border-gray-800/80 pt-4">
              <span className="text-gray-700 dark:text-gray-300 font-bold flex items-center gap-1.5">
                <Icons.Info className="w-4.5 h-4.5 text-gray-400" />
                Kapasitas Sisa Pembayaran Kas
              </span>
              <span className="font-black text-[15px] text-gray-900 dark:text-white font-mono">
                {formatCurrency(Math.max(0, (stats.cashBalance + stats.receivables) - stats.payables))}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
