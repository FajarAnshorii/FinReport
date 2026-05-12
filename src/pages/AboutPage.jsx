import React from 'react'
import * as Icons from 'lucide-react'

export default function AboutPage({ setView }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] -z-10 pointer-events-none" />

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

      {/* About Main Section */}
      <section className="py-20 px-6 max-w-4xl mx-auto space-y-16">
        <div className="space-y-6 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white">Tentang FinReport</h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Menjembatani celah antara pencatatan pembukuan konvensional yang rumit dengan kebutuhan pimpinan bisnis modern akan akurasi data real-time yang instan.
          </p>
        </div>

        {/* Vision & Values */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
          <div className="p-8 rounded-2xl border border-white/5 bg-white/[0.02]">
            <Icons.Target className="w-8 h-8 text-blue-400 mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">Mengapa FinReport Lahir?</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Banyak UMKM dan pengusaha berkembang di Indonesia kesulitan menyusun laporan laba rugi yang standar akuntansi karena software akuntansi di pasaran terlalu kompleks dan mahal. FinReport lahir sebagai solusi sederhana yang memotong kompleksitas tersebut namun tetap mempertahankan presisi standar industri.
            </p>
          </div>

          <div className="p-8 rounded-2xl border border-white/5 bg-white/[0.02]">
            <Icons.Award className="w-8 h-8 text-blue-400 mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">Nilai Utama Kami</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Kami memprioritaskan visualisasi yang modern, kemudahan integrasi cetak A4 instan, otomatisasi notifikasi transaksi, serta teknologi AI Forecasting guna memberikan keunggulan kompetitif bagi kelangsungan arus kas operasional bisnis Anda.
            </p>
          </div>
        </div>

        {/* Who is it for? */}
        <div className="space-y-8">
          <h2 className="text-2xl font-bold text-white text-center">Untuk Siapa FinReport Dirancang?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: 'Pemilik Bisnis', desc: 'Memantau profitabilitas bersih dan proyeksi sisa kas untuk keputusan ekspansi taktis.' },
              { title: 'Staf Keuangan', desc: 'Mencatat transaksi, mengelola reimbursment kas kecil, dan mencetak laporan resmi tanpa pusing.' },
              { title: 'UMKM Berkembang', desc: 'Meninggalkan pembukuan manual buku tulis yang rawan hilang menuju pencatatan cloud aman.' },
              { title: 'Konsultan Finansial', desc: 'Memberikan analisis rasio kinerja keuangan yang elegan kepada klien bisnis dengan cepat.' }
            ].map((target, i) => (
              <div key={i} className="p-6 rounded-xl border border-white/5 bg-gradient-to-b from-white/[0.01] to-transparent text-center space-y-2">
                <span className="text-xs font-bold text-blue-400 block uppercase tracking-wider">Segmen {i+1}</span>
                <h4 className="font-bold text-sm text-white">{target.title}</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">{target.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Call to Action */}
        <div className="rounded-2xl border border-blue-500/10 bg-blue-950/20 p-8 text-center space-y-4">
          <h3 className="text-lg font-bold text-white">Ingin Mencoba Dashboard Kami Sekarang?</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Tanpa perlu registrasi atau kartu kredit, Anda dapat menguji fungsionalitas penuh dashboard akuntansi kami dalam mode Read-Only dengan data simulasi gratis.
          </p>
          <div className="flex justify-center gap-4 pt-2">
            <button onClick={() => { setView('demo') }} className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold rounded-xl shadow-lg hover:shadow-blue-500/20 transition-all">
              Coba Mode Demo Gratis
            </button>
            <button onClick={() => setView('pricing')} className="px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-bold rounded-xl transition-all">
              Lihat Paket Harga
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
