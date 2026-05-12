import React, { useState } from 'react'
import * as Icons from 'lucide-react'

export default function PricingPage({ setView, setSelectedPlan }) {
  const [isYearly, setIsYearly] = useState(false)

  const plans = [
    {
      id: 'Starter',
      name: 'Starter Plan',
      desc: 'Cocok untuk bisnis kecil dan rintisan awal yang baru merintis pembukuan keuangan.',
      priceMonthly: 149000,
      priceYearly: 1490000,
      features: [
        'Dashboard Keuangan Dasar',
        'Laporan Kas Masuk & Keluar',
        'Ledger Data Transaksi Teratur',
        'Maksimal 1 Akun Staf',
        'Simpan Data Lokal Otomatis',
        'Dukungan via Email'
      ],
      color: 'border-white/5 bg-white/[0.02]',
      btnStyle: 'bg-white/5 hover:bg-white/10 text-white border border-white/10'
    },
    {
      id: 'Professional',
      name: 'Professional Plan',
      desc: 'Solusi lengkap untuk UMKM berkembang yang butuh laporan resmi & analisis dalam.',
      priceMonthly: 299000,
      priceYearly: 2990000,
      features: [
        'Semua fitur paket Starter',
        'AI Cash Flow Forecasting',
        'Laba Rugi Standar Akuntansi (Cetak A4)',
        'Manajemen Utang & Piutang',
        'Modul Kas Kecil & Reimbursement',
        'Maksimal 5 Akun Staf',
        'Analisis Rasio Likuiditas Cerdas',
        'Dukungan Teknis Prioritas'
      ],
      recommended: true,
      color: 'border-blue-500/30 bg-blue-950/20 shadow-blue-500/10 shadow-lg',
      btnStyle: 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-lg hover:shadow-blue-500/20'
    },
    {
      id: 'Enterprise',
      name: 'Enterprise Plan',
      desc: 'Kapasitas maksimal untuk korporasi menengah, yayasan, atau agensi besar.',
      priceMonthly: 599000,
      priceYearly: 5990000,
      features: [
        'Semua fitur paket Professional',
        'Akses Pengguna / Staf Tanpa Batas',
        'Audit Trail Log Terbuka',
        'Sistem Otomatisasi Terintegrasi',
        'Penyimpanan Backup Checkpoint Bebas',
        'Kustomisasi Logo & Profile Cloud',
        'WhatsApp Notifikasi Terintegrasi',
        'Dukungan Telepon 24/7'
      ],
      color: 'border-white/5 bg-white/[0.02]',
      btnStyle: 'bg-white/5 hover:bg-white/10 text-white border border-white/10'
    }
  ]

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price)
  }

  const handleChoosePlan = (plan) => {
    setSelectedPlan({
      id: plan.id,
      name: plan.name,
      billingCycle: isYearly ? 'yearly' : 'monthly',
      price: isYearly ? plan.priceYearly : plan.priceMonthly
    })
    setView('register')
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans overflow-hidden">
      {/* Glow */}
      <div className="absolute top-0 right-1/3 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[140px] -z-10 pointer-events-none" />

      {/* Navigation */}
      <nav className="border-b border-white/5 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('landing')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Icons.TrendingUp className="w-5.5 h-5.5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight text-white">FinReport</span>
          </div>

          <div className="flex items-center gap-6">
            <button onClick={() => setView('landing')} className="text-xs font-semibold text-slate-300 hover:text-white transition-colors flex items-center gap-1.5">
              <Icons.ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
            </button>
          </div>
        </div>
      </nav>

      {/* Pricing Intro */}
      <section className="py-20 px-6 max-w-6xl mx-auto space-y-16">
        <div className="text-center space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-bold text-blue-400 uppercase tracking-widest">
            Investasi Cerdas Untuk Bisnis
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white">Rencana Paket Berlangganan</h1>
          <p className="text-slate-400 text-sm max-w-xl mx-auto leading-relaxed">
            Pilih paket langganan terbaik yang sesuai dengan kebutuhan pencatatan akuntansi bisnis Anda saat ini. Batalkan kapan saja.
          </p>

          {/* Toggle Switch */}
          <div className="flex items-center justify-center gap-4 pt-4">
            <span className={`text-xs font-bold ${!isYearly ? 'text-white' : 'text-slate-500'}`}>Bulanan</span>
            <button 
              onClick={() => setIsYearly(!isYearly)}
              className="relative w-12 h-6 bg-blue-600 rounded-full p-0.5 focus:outline-none transition-colors"
            >
              <span 
                className={`block w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-200 ${isYearly ? 'translate-x-6' : 'translate-x-0'}`} 
              />
            </button>
            <span className={`text-xs font-bold flex items-center gap-1.5 ${isYearly ? 'text-white' : 'text-slate-500'}`}>
              Tahunan <span className="bg-emerald-500/25 border border-emerald-500/40 px-2 py-0.5 text-[9px] text-emerald-400 font-extrabold rounded-full uppercase">Hemat 2 Bulan</span>
            </span>
          </div>
        </div>

        {/* Plan Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-5xl mx-auto">
          {plans.map((plan) => (
            <div 
              key={plan.id}
              className={`p-8 rounded-3xl border flex flex-col justify-between relative transition-all duration-300 hover:scale-[1.01] ${plan.color}`}
            >
              {plan.recommended && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-blue-600 text-[10px] font-extrabold text-white uppercase tracking-wider shadow-lg shadow-blue-500/30">
                  REKOMENDASI TERPOPULER
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <h3 className="font-extrabold text-lg text-white">{plan.name}</h3>
                  <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">{plan.desc}</p>
                </div>

                <div className="py-2 border-y border-white/5">
                  <span className="text-3xl font-extrabold text-white">
                    {formatPrice(isYearly ? plan.priceYearly : plan.priceMonthly)}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold"> / {isYearly ? 'tahun' : 'bulan'}</span>
                </div>

                <ul className="space-y-3">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-300">
                      <Icons.Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-8">
                <button 
                  onClick={() => handleChoosePlan(plan)}
                  className={`w-full py-3.5 rounded-xl font-bold text-xs transition-all ${plan.btnStyle}`}
                >
                  Pilih Paket ini
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* QRIS Trust Footer */}
        <div className="max-w-3xl mx-auto p-6 rounded-2xl border border-white/5 bg-white/[0.01] flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-left">
            <Icons.QrCode className="w-8 h-8 text-blue-400 flex-shrink-0" />
            <div>
              <h4 className="font-bold text-xs text-white">Pembayaran QRIS Nasional Instan</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Pembayaran diverifikasi secara otomatis dalam 3 detik setelah memindai QRIS Jester Official.
              </p>
            </div>
          </div>
          <span className="text-[10px] font-extrabold text-slate-500 border border-white/10 px-3 py-1.5 rounded-lg select-none uppercase tracking-wider">
            Satu QRIS untuk Semua Aplikasi
          </span>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-xs text-slate-500 bg-slate-950">
        <p>&copy; 2026 Copyright by BYL SERVICES. Hak cipta dilindungi undang-undang.</p>
      </footer>
    </div>
  )
}
