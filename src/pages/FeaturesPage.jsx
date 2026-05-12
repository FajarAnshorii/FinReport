import React from 'react'
import * as Icons from 'lucide-react'

export default function FeaturesPage({ setView }) {
  const detailFeatures = [
    { icon: 'LayoutDashboard', title: 'Dashboard Finansial Eksekutif', desc: 'Summary ringkas kas masuk, keluar, rasio laba bersih, dan grafik tren bulanan interaktif.' },
    { icon: 'TrendingUp', title: 'Laporan Pendapatan Mendalam', desc: 'Visualisasi grafik sumber-sumber kas masuk terbesar dengan filter kategori cerdas.' },
    { icon: 'TrendingDown', title: 'Laporan Pengeluaran Teratur', desc: 'Identifikasi alokasi pengeluaran bulanan yang dinilai berisiko melebihi limit anggaran.' },
    { icon: 'RefreshCcw', title: 'Pemantauan Arus Kas (Cash Flow)', desc: 'Analisis harian arus kas masuk dan keluar secara mendetail dengan sistem kalkulasi dinamis.' },
    { icon: 'FileText', title: 'Laporan Laba Rugi Resmi (A4)', desc: 'Optimasi cetak khusus dengan standardisasi akuntansi resmi untuk kebutuhan pelaporan direksi.' },
    { icon: 'Database', title: 'Ledger Transaksi Lengkap', desc: 'Database kas masuk-keluar utama dengan pencatatan deskripsi, metode pembayaran, dan status.' },
    { icon: 'Briefcase', title: 'Manajemen Utang & Piutang', desc: 'Melacak tenggat waktu jatuh tempo penagihan piutang pelanggan atau pelunasan utang supplier.' },
    { icon: 'Banknote', title: 'Persetujuan Reimbursement', desc: 'Alur persetujuan klaim kas kecil karyawan yang transparan dilengkapi dengan pengisian formulir instan.' },
    { icon: 'Target', title: 'Target Tabungan & Aset Tetap', desc: 'Perencanaan target tabungan investasi dan sistem depresiasi penyusutan aset tetap secara otomatis.' },
    { icon: 'Cpu', title: 'AI Proyeksi & Analisis Rasio', desc: 'Pemberian rekomendasi kesehatan keuangan otomatis dan perhitungan rasio likuiditas bisnis.' },
    { icon: 'Activity', title: 'Audit Trail & Log Aktivitas', desc: 'Melacak seluruh aktivitas penambahan, pengeditan, atau penghapusan data oleh staf akuntansi.' },
    { icon: 'Users', title: 'Manajemen Staf & Pengguna', desc: 'Mengelola daftar staf kasir atau admin dengan foto inisial profil yang dinamis.' }
  ]

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans overflow-hidden">
      {/* Glow */}
      <div className="absolute top-0 left-1/3 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] -z-10 pointer-events-none" />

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

      {/* Main Features Section */}
      <section className="py-20 px-6 max-w-6xl mx-auto space-y-16">
        <div className="text-center space-y-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Eksplorasi Fitur Premium</h1>
          <p className="text-slate-400 text-sm max-w-xl mx-auto leading-relaxed">
            Dilengkapi dengan modul akuntansi yang lengkap guna memastikan pengelolaan pembukuan bisnis Anda berjalan dengan akurat, rapi, dan cepat.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {detailFeatures.map((feat, i) => {
            const Icon = Icons[feat.icon]
            return (
              <div key={i} className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-indigo-500/30 hover:bg-white/[0.04] transition-all group duration-300">
                <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-5 group-hover:scale-110 transition-transform">
                  {Icon && <Icon className="w-5 h-5" />}
                </div>
                <h3 className="font-bold text-base text-white mb-2">{feat.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            )
          })}
        </div>

        {/* Highlight Section: AI and PDF Print */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
          <div className="p-8 rounded-2xl border border-blue-500/10 bg-gradient-to-br from-blue-950/20 to-transparent flex gap-6 items-start">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 flex-shrink-0">
              <Icons.Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-base text-white">AI Financial Projections</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Algoritma kecerdasan buatan kami menganalisis perilaku arus kas historis untuk menghitung trend laba, trend defisit, dan memberikan saran mitigasi biaya operasional sebelum keuangan perusahaan mengalami masa kritis.
              </p>
            </div>
          </div>

          <div className="p-8 rounded-2xl border border-indigo-500/10 bg-gradient-to-br from-indigo-950/20 to-transparent flex gap-6 items-start">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
              <Icons.Printer className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-base text-white">Format Cetak Laba Rugi Khusus</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Jangan khawatir tentang kerapian dokumen saat dicetak. Sistem secara cerdas menyembunyikan elemen dashboard non-cetak dan memperluas kolom tabel akuntansi A4 secara sempurna, lengkap dengan cap tanda tangan resmi.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Banner */}
        <div className="rounded-3xl border border-white/5 bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 p-8 text-center space-y-4">
          <h3 className="font-bold text-lg text-white">Tertarik Menguji Semua Fitur Secara Nyata?</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Gunakan mode demo kami untuk melihat secara langsung bagaimana grafik dinamis ini memproses transaksi pembukuan.
          </p>
          <div className="flex justify-center gap-4 pt-2">
            <button onClick={() => setView('demo')} className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/20 transition-all">
              Buka Demo Sandbox
            </button>
            <button onClick={() => setView('pricing')} className="px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold rounded-xl transition-all">
              Lihat Rencana Langganan
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-xs text-slate-500 bg-slate-950">
        <p>&copy; 2026 Copyright by BYL SERVICES. Hak cipta dilindungi undang-undang.</p>
      </footer>
    </div>
  )
}
