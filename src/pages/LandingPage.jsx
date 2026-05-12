import React, { useState } from 'react'
import * as Icons from 'lucide-react'

export default function LandingPage({ setView, setDemoMode }) {
  const [faqOpen, setFaqOpen] = useState(null)

  const features = [
    { icon: 'LineChart', title: 'AI Financial Forecasting', desc: 'Proyeksi arus kas cerdas untuk 1, 3, dan 6 bulan ke depan otomatis berbasis regresi run-rate.' },
    { icon: 'FileText', title: 'Laporan Laba Rugi A4', desc: 'Cetak laporan keuangan standar akuntansi resmi yang bersih dan teratur dengan satu klik saja.' },
    { icon: 'ShieldAlert', title: 'Keamanan Berlapis (2FA)', desc: 'Setup OTP dua faktor standar Authy/Google Authenticator, IP Whitelisting, dan sesi auto-logout.' },
    { icon: 'Database', title: 'Manajemen Transaksi', desc: 'Buku besar transaksi digital interaktif dengan filtering kategori dan status pembayaran teratur.' },
    { icon: 'Briefcase', title: 'Utang & Piutang', desc: 'Kelola penagihan jatuh tempo dan pembayaran utang usaha agar tidak mengganggu arus kas operasional.' },
    { icon: 'Banknote', title: 'Kas Kecil & Reimburse', desc: 'Alur persetujuan klaim biaya (reimbursement) staf akuntansi yang cepat, transparan, dan aman.' }
  ]

  const steps = [
    { step: '01', title: 'Pilih Paket Anda', desc: 'Tentukan paket Starter, Professional, atau Enterprise sesuai skala bisnis Anda.' },
    { step: '02', title: 'Scan QRIS Jester Official', desc: 'Lakukan pembayaran aman instan menggunakan QRIS resmi yang terintegrasi di halaman checkout.' },
    { step: '03', title: 'Sistem Aktif Instan', desc: 'Akses penuh ke seluruh modul laporan keuangan premium langsung dibuka secara otomatis!' }
  ]

  const faqs = [
    { q: 'Apakah data keuangan saya aman?', a: 'Sangat aman. Seluruh data keuangan Anda dienkripsi dan disimpan secara privat di dalam memori perangkat Anda (atau cloud database terenkripsi jika menggunakan paket Enterprise), serta dilindungi dengan IP Whitelisting dan autentikasi OTP dua faktor.' },
    { q: 'Bagaimana cara melakukan pembayaran?', a: 'Kami menggunakan sistem pembayaran QRIS resmi (JESTER OFFICIAL). Anda cukup melakukan scan QR-code dari aplikasi mobile banking (BCA, Mandiri, dll) atau e-wallet (GoPay, OVO, Dana) Anda, lalu sistem akan aktif otomatis secara instan.' },
    { q: 'Apakah saya bisa mencetak laporan keuangan?', a: 'Ya, seluruh laporan keuangan dirancang dengan format A4 standar akuntansi profesional dan fully-optimized untuk dicetak langsung ke printer fisik atau disimpan sebagai file PDF tanpa menyertakan sidebar navigasi.' },
    { q: 'Apakah ada masa uji coba (Demo)?', a: 'Tentu saja! Anda bisa menekan tombol "Coba Demo" di menu navigasi untuk mencoba dashboard finansial secara langsung dalam mode Read-Only dengan data simulasi gratis tanpa mendaftar.' }
  ]

  const handleStartDemo = () => {
    setDemoMode(true)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-600 selection:text-white overflow-hidden">
      {/* Glow Effects */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute top-[40%] right-1/4 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[150px] -z-10 pointer-events-none" />

      {/* Navigation */}
      <nav className="border-b border-white/5 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3 cursor-pointer" onClick={() => setView('landing')}>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Icons.TrendingUp className="w-4.5 h-4.5 sm:w-5.5 sm:h-5.5 text-white" />
            </div>
            <span className="font-bold text-sm sm:text-lg tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">FinReport</span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <button onClick={() => setView('about')} className="hover:text-white transition-colors">Tentang Layanan</button>
            <button onClick={() => setView('features')} className="hover:text-white transition-colors">Fitur Utama</button>
            <button onClick={() => setView('pricing')} className="hover:text-white transition-colors">Harga Paket</button>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button onClick={handleStartDemo} className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold hover:text-white text-slate-300 transition-all">
              <Icons.PlayCircle className="w-4 h-4 text-blue-500" /> Coba Demo
            </button>
            <button onClick={() => setView('login')} className="px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors">
              Masuk
            </button>
            <button onClick={() => setView('pricing')} className="px-3 py-1.5 sm:px-5 sm:py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[11px] sm:text-xs font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/20 transition-all">
              Mulai Langganan
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-10 pb-16 md:pt-28 md:pb-32 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto text-center space-y-6 sm:space-y-8">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-[9px] sm:text-[11px] font-bold text-blue-400 uppercase tracking-widest">
            <Icons.Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> Sistem Laporan Keuangan SaaS No. 1 di Indonesia
          </div>
          
          <h1 className="text-2xl sm:text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Sistem Laporan Keuangan Profesional <br className="hidden md:inline" />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Untuk Bisnis Modern & UMKM
            </span>
          </h1>

          <p className="text-xs sm:text-base md:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Kelola pembukuan usaha, hitung utang-piutang, monitor klaim kas kecil, dan cetak laporan keuangan laba-rugi resmi standar akuntansi dalam hitungan detik didukung proyeksi AI pintar.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button onClick={() => setView('pricing')} className="w-full sm:w-auto px-6 py-3 sm:px-8 sm:py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl sm:rounded-2xl hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-blue-500/15 hover:shadow-blue-500/30 transition-all text-xs sm:text-sm flex items-center justify-center gap-2">
              Mulai Berlangganan Sekarang <Icons.ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button onClick={handleStartDemo} className="w-full sm:w-auto px-6 py-3 sm:px-8 sm:py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold rounded-xl sm:rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all text-xs sm:text-sm flex items-center justify-center gap-2">
              <Icons.Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-500" /> Lihat Live Demo
            </button>
          </div>

          {/* Interactive Mockup Preview */}
          <div className="pt-16 max-w-4xl mx-auto">
            <div className="relative rounded-2xl border border-white/10 bg-slate-900/40 p-4 shadow-2xl backdrop-blur-xl group hover:border-white/15 transition-colors">
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/10 via-transparent to-indigo-600/10 rounded-2xl opacity-50 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-center gap-2 mb-4 px-2">
                <span className="w-3 h-3 rounded-full bg-red-500/60" />
                <span className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <span className="w-3 h-3 rounded-full bg-green-500/60" />
                <div className="h-5 w-48 rounded bg-white/5 mx-auto text-[9px] text-slate-500 font-mono flex items-center justify-center">
                  app.finreport.id/dashboard
                </div>
              </div>
              <div className="rounded-xl overflow-hidden border border-white/5 relative bg-slate-950 aspect-[16/9] flex flex-col items-center justify-center p-6 text-center">
                {/* Simulated Premium Dashboard UI */}
                <div className="w-full h-full flex flex-col justify-between">
                  {/* Top line */}
                  <div className="flex justify-between items-center pb-4 border-b border-white/5">
                    <div className="flex items-center gap-2 text-left">
                      <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-xs font-bold text-white">FR</div>
                      <div>
                        <p className="text-[10px] font-bold text-white">Sistem FinReport</p>
                        <p className="text-[8px] text-slate-500">Januari 2026</p>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <div className="h-4 w-12 bg-white/5 rounded text-[8px] flex items-center justify-center text-slate-400">Settings</div>
                      <div className="h-4 w-12 bg-blue-500/20 rounded text-[8px] flex items-center justify-center text-blue-400 font-bold">Aktif</div>
                    </div>
                  </div>
                  {/* Main Grid Mock */}
                  <div className="grid grid-cols-3 gap-3 my-auto text-left">
                    <div className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-1">
                      <p className="text-[8px] text-slate-400 uppercase font-bold">Total Pemasukan</p>
                      <p className="text-xs font-bold text-emerald-400">Rp 450.000.000</p>
                      <span className="text-[7px] text-emerald-500 font-semibold">+12.5% vs bln lalu</span>
                    </div>
                    <div className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-1">
                      <p className="text-[8px] text-slate-400 uppercase font-bold">Total Pengeluaran</p>
                      <p className="text-xs font-bold text-rose-400">Rp 120.000.000</p>
                      <span className="text-[7px] text-emerald-500 font-semibold">-4.2% vs bln lalu</span>
                    </div>
                    <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl space-y-1 relative overflow-hidden">
                      <div className="absolute top-1 right-1 px-1.5 py-0.5 rounded text-[6px] font-bold bg-blue-500 text-white animate-pulse">AI PROYEKSI</div>
                      <p className="text-[8px] text-slate-300 uppercase font-bold">Net Laba Bersih</p>
                      <p className="text-xs font-bold text-blue-400">Rp 330.000.000</p>
                      <span className="text-[7px] text-blue-400 font-semibold">Tumbuh Sehat (Optimal)</span>
                    </div>
                  </div>
                  {/* Charts simulation */}
                  <div className="h-20 bg-white/5 border border-white/5 rounded-xl p-2 flex items-end justify-between gap-1.5">
                    {[40, 65, 35, 80, 50, 95, 60, 85, 45, 100, 75, 90].map((h, i) => (
                      <div key={i} className="flex-1 bg-gradient-to-t from-blue-600/40 to-blue-500 h-full rounded-sm relative group" style={{ height: `${h}%` }}>
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-900 border border-white/10 px-1 rounded text-[6px] text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          {h}% Profit
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="py-24 border-t border-white/5 bg-slate-900/20 px-6 relative">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Lengkap & Mudah Digunakan</h2>
            <p className="text-slate-400 max-w-xl mx-auto text-sm leading-relaxed">
              Seluruh modul pencatatan dan pelaporan keuangan dirancang modern untuk memangkas jam kerja manual departemen keuangan Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => {
              const Icon = Icons[f.icon]
              return (
                <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-blue-500/30 hover:bg-white/[0.08] transition-all group duration-300">
                  <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-5 group-hover:scale-110 transition-transform">
                    {Icon && <Icon className="w-5.5 h-5.5" />}
                  </div>
                  <h3 className="font-bold text-base text-white mb-2">{f.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How It Works / Workflow */}
      <section className="py-24 border-t border-white/5 px-6">
        <div className="max-w-5xl mx-auto space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Mulai Hanya Dalam 3 Langkah</h2>
            <p className="text-slate-400 max-w-xl mx-auto text-sm leading-relaxed">
              Daftar hari ini dan nikmati kemudahan otomatisasi pelaporan keuangan bisnis Anda secara langsung.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s, i) => (
              <div key={i} className="p-8 rounded-2xl bg-gradient-to-br from-white/[0.03] to-transparent border border-white/5 relative">
                <span className="text-4xl font-extrabold text-blue-500/20 absolute top-4 right-6 font-mono">{s.step}</span>
                <h3 className="font-bold text-base text-white mb-3 mt-4">{s.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* QRIS Trust Section */}
      <section className="py-16 border-y border-white/5 bg-gradient-to-r from-blue-950/20 via-slate-900/40 to-blue-950/20 px-6 text-center">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-left space-y-2">
            <h3 className="text-xl font-bold text-white">Satu QRIS untuk Semua Pembayaran</h3>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              Proses checkout pembayaran cepat, aman, dan instan menggunakan QRIS resmi terverifikasi atas nama <strong>JESTER OFFICIAL, TANDES</strong>.
            </p>
          </div>
          <div className="flex items-center gap-6 bg-white/5 border border-white/10 px-6 py-4 rounded-2xl">
            <div className="text-left">
              <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block">Metode Pembayaran</span>
              <span className="text-sm font-bold text-blue-400">QRIS Nasional (GPN)</span>
            </div>
            <Icons.QrCode className="w-10 h-10 text-white" />
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="py-24 px-6 max-w-4xl mx-auto space-y-16">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-extrabold text-white">Pertanyaan Sering Diajukan</h2>
          <p className="text-slate-400 text-sm">Semua hal yang perlu Anda ketahui mengenai sistem langganan FinReport</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden transition-all">
              <button 
                onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                className="w-full px-6 py-5 text-left flex items-center justify-between text-white font-semibold text-sm hover:bg-white/[0.02] transition-colors"
              >
                <span>{faq.q}</span>
                {faqOpen === i ? <Icons.Minus className="w-4 h-4 text-blue-400" /> : <Icons.Plus className="w-4 h-4 text-blue-400" />}
              </button>
              {faqOpen === i && (
                <div className="px-6 pb-5 pt-1 text-xs text-slate-400 leading-relaxed border-t border-white/5 bg-slate-900/20">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA Final Banner */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-900/20 via-indigo-950/20 to-slate-950 p-10 md:p-16 text-center space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Siap Mengubah Pengelolaan Keuangan Anda?</h2>
          <p className="text-slate-400 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
            Dapatkan akses instan ke sistem informasi akuntansi tercanggih dengan fitur forecasting AI pertama di Indonesia.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button onClick={() => setView('pricing')} className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold rounded-xl hover:shadow-lg hover:shadow-blue-500/20 transition-all">
              Berlangganan Sekarang
            </button>
            <button onClick={handleStartDemo} className="w-full sm:w-auto px-8 py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-bold rounded-xl transition-all">
              Coba Demo Dulu
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-6 bg-slate-950 text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white">
              <Icons.TrendingUp className="w-4 h-4" />
            </div>
            <span className="font-bold text-white text-sm">FinReport</span>
          </div>
          <p>&copy; 2026 Copyright by BYL SERVICES. Hak cipta dilindungi oleh undang-undang.</p>
          <div className="flex gap-6">
            <button onClick={() => setView('about')} className="hover:text-white transition-colors">Tentang</button>
            <button onClick={() => setView('features')} className="hover:text-white transition-colors">Fitur</button>
            <button onClick={() => setView('pricing')} className="hover:text-white transition-colors">Harga</button>
          </div>
        </div>
      </footer>
    </div>
  )
}
