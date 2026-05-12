import React from 'react'
import * as Icons from 'lucide-react'

export default function PaymentSuccess({ setView }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      {/* Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] -z-10 pointer-events-none" />

      <div className="max-w-md w-full bg-slate-900/50 border border-white/5 rounded-3xl p-10 backdrop-blur-md shadow-2xl space-y-6">
        <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/15 animate-bounce">
          <Icons.CheckCircle className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="text-[10px] font-bold bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full text-emerald-400 uppercase tracking-widest inline-block">TRANSAKSI SUKSES</span>
          <h2 className="text-xl font-bold text-white">Pembayaran Diterima!</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Terima kasih! Pembayaran langganan Anda berhasil dikonfirmasi secara otomatis oleh sistem kami. Status akun Anda kini aktif.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-950/40 border border-white/5 space-y-2 text-xs text-left">
          <div className="flex justify-between">
            <span className="text-slate-500">Status Langganan:</span>
            <span className="font-bold text-emerald-400">AKTIF (Active)</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Aktivasi Sesi:</span>
            <span className="font-bold text-white">Instan</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Merchant:</span>
            <span className="font-bold text-white">JESTER OFFICIAL</span>
          </div>
        </div>

        <div className="pt-2">
          <button 
            onClick={() => setView('app')}
            className="btn-primary w-full justify-center py-3.5 font-bold text-xs bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:shadow-lg hover:shadow-emerald-500/20 shadow-xl transition-all"
          >
            Masuk ke Dashboard Sistem Keuangan <Icons.ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
