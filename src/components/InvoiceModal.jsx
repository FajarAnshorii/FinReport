import React, { useEffect, useRef } from 'react'
import * as Icons from 'lucide-react'
import { useCurrency } from '../context/CurrencyContext'
import { useSettings } from '../context/SettingsContext'

export default function InvoiceModal({ isOpen, onClose, transaction }) {
  const { formatCurrency, exchangeRate, currencyInfo } = useCurrency()
  const { settings } = useSettings()
  const printRef = useRef()

  useEffect(() => {
    // Add custom class to body when printable modal is open to help print media styling
    if (isOpen) {
      document.body.classList.add('invoice-modal-open')
    } else {
      document.body.classList.remove('invoice-modal-open')
    }
    return () => document.body.classList.remove('invoice-modal-open')
  }, [isOpen])

  if (!isOpen || !transaction) return null

  const isIncome = transaction.type === 'Income'
  const docType = isIncome ? 'INVOICE' : 'RECEIPT'
  const prefix = isIncome ? 'INV' : 'REC'
  
  // Format transaction date safely
  const txDate = new Date(transaction.date)
  const formattedDateString = txDate.toISOString().split('T')[0].replace(/-/g, '')
  const docNumber = `${prefix}-${formattedDateString}-${transaction.id.toString().padStart(4, '0')}`

  // Print trigger
  const handlePrint = () => {
    window.print()
  }

  // Verification QR data URL (simple scan representation)
  const qrValue = encodeURIComponent(`FinReport Verification | Doc: ${docNumber} | Amount: ${formatCurrency(transaction.amount)} | Status: PAID`)
  const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${qrValue}&bgcolor=ffffff`

  return (
    <div className="modal-overlay z-50 overflow-y-auto py-10" onClick={onClose}>
      <div className="modal-content max-w-3xl p-0 overflow-hidden bg-gray-100 dark:bg-gray-800 border-0" onClick={e => e.stopPropagation()}>
        
        {/* Modal Controls Bar (hidden on print) */}
        <div className="flex items-center justify-between p-4.5 bg-white dark:bg-gray-950 border-b border-gray-100 dark:border-gray-900 print:hidden">
          <div>
            <h3 className="font-bold text-sm text-gray-900 dark:text-white">Pratinjau {isIncome ? 'Invoice' : 'Kwitansi'}</h3>
            <p className="text-[11px] text-gray-400 mt-0.5">Siap dicetak atau disimpan sebagai dokumen PDF resmi</p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={handlePrint}
              className="px-4 py-2 text-xs font-bold rounded-xl text-white bg-blue-600 hover:bg-blue-700 transition-all flex items-center gap-1.5 shadow-lg shadow-blue-500/10"
            >
              <Icons.Printer className="w-4 h-4" /> Cetak Dokumen
            </button>
            <button 
              onClick={onClose} 
              className="p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-900 text-gray-400"
            >
              <Icons.X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Content Outer (White A4 simulation sheet) */}
        <div className="p-8 md:p-12 max-w-[800px] mx-auto bg-white text-gray-800 font-sans leading-relaxed print:p-0 print:m-0 print:shadow-none" ref={printRef} id="printable-invoice">
          
          {/* Document Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b pb-8 border-gray-200">
            <div>
              {/* Logo / Company Name */}
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-lg flex-shrink-0">
                  <Icons.TrendingUp className="w-4.5 h-4.5" />
                </div>
                <h1 className="font-black text-lg tracking-tight text-gray-900">{settings.companyName || 'PT. FINREPORT INDONESIA'}</h1>
              </div>
              <p className="text-xs text-gray-500 font-medium">{settings.companyAddress || 'Gedung Finance Suite, Lantai 12, Kav. 25, Jakarta Selatan'}</p>
              <p className="text-xs text-gray-500 font-medium mt-0.5">Telp: {settings.companyPhone || '021-5092822'} | Email: {settings.companyEmail || 'finance@finreport.com'}</p>
            </div>
            <div className="text-right sm:text-right">
              <h2 className="font-extrabold text-3xl tracking-tight text-blue-600">{docType}</h2>
              <p className="text-xs font-mono font-bold text-gray-500 mt-1">{docNumber}</p>
            </div>
          </div>

          {/* Document Metadata Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-8 border-b border-gray-100">
            <div>
              <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest mb-2">DITERBITKAN UNTUK</p>
              <h3 className="font-bold text-sm text-gray-900">{isIncome ? 'Klien Penerima Layanan' : 'Vendor Penyedia Jasa'}</h3>
              <p className="text-xs font-semibold text-gray-600 mt-1">{transaction.description.split('(')[1]?.replace(')', '') || 'Pihak Rekanan Eksternal'}</p>
              <p className="text-xs text-gray-500 mt-0.5">Kategori: {transaction.category}</p>
            </div>
            <div className="sm:text-right md:text-right">
              <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest mb-2">RINCIAN DOKUMEN</p>
              <p className="text-xs font-medium text-gray-600">Tanggal Terbit: <strong className="text-gray-900">{new Date(transaction.date).toLocaleDateString('id-ID', { dateStyle: 'long' })}</strong></p>
              <p className="text-xs font-medium text-gray-600 mt-1">Metode Pembayaran: <strong className="text-gray-900">{transaction.method}</strong></p>
              <p className="text-xs font-medium text-gray-600 mt-1">Status Transaksi: <strong className="text-emerald-600">LUNAS / PAID</strong></p>
            </div>
          </div>

          {/* Ledger Table */}
          <div className="py-8">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-2.5 text-xs font-extrabold text-gray-400 uppercase tracking-wider">Item Deskripsi Transaksi</th>
                  <th className="py-2.5 text-xs font-extrabold text-gray-400 uppercase tracking-wider">Kategori</th>
                  <th className="py-2.5 text-xs font-extrabold text-gray-400 uppercase tracking-wider text-right">Total Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td className="py-4 text-xs font-bold text-gray-900">
                    {transaction.description.split('(')[0].trim() || 'Pembayaran Transaksi'}
                    <span className="block text-[10px] font-medium text-gray-400 mt-1">ID Transaksi: #{transaction.id} | Metode: {transaction.method}</span>
                  </td>
                  <td className="py-4 text-xs font-semibold text-gray-500">{transaction.category}</td>
                  <td className="py-4 text-xs font-extrabold text-gray-900 text-right">{formatCurrency(transaction.amount)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Totals Section */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-6 border-t border-b border-gray-200 gap-6">
            <div>
              <p className="text-xs text-gray-500 font-medium italic">Catatan: Dokumen ini diterbitkan secara sah oleh sistem keuangan dan berlaku sebagai bukti pembayaran elektronik resmi.</p>
            </div>
            <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-12 border-t sm:border-0 pt-4 sm:pt-0">
              <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider">TOTAL YANG DIBAYAR</span>
              <span className="text-xl font-black text-blue-600">{formatCurrency(transaction.amount)}</span>
            </div>
          </div>

          {/* Stamp, QR Code, and Sign-off */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-10 items-center justify-between relative">
            {/* Stamp (LUNAS Seal) */}
            <div className="flex justify-center sm:justify-start">
              <div className="relative w-32 h-14 border-4 border-emerald-500/70 rounded-xl flex items-center justify-center -rotate-12 transform shadow shadow-emerald-500/10">
                <span className="font-black text-lg tracking-widest text-emerald-500/85">PAID</span>
                <div className="absolute inset-0.5 border border-dashed border-emerald-500/50 rounded-lg pointer-events-none" />
                {/* Micro details inside stamp */}
                <div className="absolute top-0 right-1 text-[7px] font-bold text-emerald-400/80">VERIFIED</div>
                <div className="absolute bottom-0 left-1 text-[7px] font-bold text-emerald-400/80">PT. FINREPORT</div>
              </div>
            </div>

            {/* QR Verification */}
            <div className="flex justify-center">
              <div className="text-center">
                <div className="w-20 h-20 bg-white border border-gray-100 p-1 mx-auto rounded-lg shadow-sm flex items-center justify-center">
                  <img src={qrImgUrl} alt="Verification QR Code" className="w-full h-full object-contain" />
                </div>
                <span className="text-[9px] font-extrabold text-gray-400 block mt-1 tracking-wider">SCAN TO VERIFY</span>
              </div>
            </div>

            {/* Signature Area */}
            <div className="text-center sm:text-right">
              <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest mb-1">STAF KEUANGAN RESMI</p>
              <div className="h-14 flex items-center justify-center sm:justify-end">
                {/* Premium script-style italic layout signature simulation */}
                <span className="font-serif italic text-lg text-blue-600/85 tracking-wide bg-blue-50/20 px-3 py-1 rounded border border-dashed border-blue-500/10 font-bold select-none">
                  {settings.staffName || 'Staff Keuangan'}
                </span>
              </div>
              <p className="text-xs font-bold text-gray-900 mt-1">{settings.staffName || 'Staff Keuangan'}</p>
              <p className="text-[10px] font-bold text-gray-400 mt-0.5">{settings.staffRole || 'Senior Accountant'}</p>
            </div>
          </div>

        </div>
      </div>

      {/* Global CSS Inject for printable page styles */}
      <style>{`
        @media print {
          body.invoice-modal-open {
            visibility: hidden !important;
            background: white !important;
          }
          #printable-invoice, #printable-invoice * {
            visibility: visible !important;
            color: black !important;
          }
          #printable-invoice {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: none !important;
            background: white !important;
          }
          .modal-overlay {
            background: white !important;
            position: absolute !important;
            padding: 0 !important;
            margin: 0 !important;
            top: 0 !important;
            left: 0 !important;
            width: 100% !important;
          }
          .modal-content {
            background: white !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
          }
          /* Hide standard chrome and web-layout elements */
          header, footer, nav, aside, button, .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  )
}
