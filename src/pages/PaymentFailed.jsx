import React from 'react'
import * as Icons from 'lucide-react'

export default function PaymentFailed({ setView }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      {/* Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-500/10 rounded-full blur-[120px] -z-10 pointer-events-none" />

      <div className="max-w-md w-full bg-slate-900/50 border border-white/5 rounded-3xl p-10 backdrop-blur-md shadow-2xl space-y-6">
        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto shadow-lg shadow-red-500/15 animate-pulse">
          <Icons.XCircle className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="text-[10px] font-bold bg-red-500/10 border border-red-500/20 px-3 py-1 rounded-full text-red-400 uppercase tracking-widest inline-block">TRANSAKSI GAGAL</span>
          <h2 className="text-xl font-bold text-white">Pembayaran Ditolak</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Maaf, gerbang pembayaran kami tidak dapat memproses otorisasi pembayaran Anda. Silakan periksa kembali saldo atau ganti metode pembayaran.
          </p>
        </div>

        <div className="pt-2 flex flex-col gap-2">
          <button 
            onClick={() => setView('checkout')}
            className="btn-primary w-full justify-center py-3.5 font-bold text-xs bg-red-600 hover:bg-red-700 text-white transition-all flex items-center gap-2"
          >
            <Icons.RotateCcw className="w-4 h-4" /> Ulangi Pembayaran
          </button>
          <button 
            onClick={() => setView('pricing')}
            className="w-full py-3.5 hover:bg-white/5 border border-white/10 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-all"
          >
            Lihat Paket Lainnya
          </button>
        </div>
      </div>
    </div>
  )
}
