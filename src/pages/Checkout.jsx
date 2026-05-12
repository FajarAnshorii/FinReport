import React, { useState, useEffect } from 'react'
import * as Icons from 'lucide-react'

export default function Checkout({ setView, selectedPlan, loggedInUser, onPaymentSuccess }) {
  // Retrieve initial current active user state
  const getLatestUser = () => {
    try {
      const activeSession = localStorage.getItem('saas_current_user')
      if (activeSession) return JSON.parse(activeSession)
    } catch (e) {}
    return loggedInUser || { companyName: 'CV. Berkah', email: 'user@example.com', status: 'inactive' }
  }

  const [currentUser, setCurrentUser] = useState(getLatestUser)
  const [payMethod, setPayMethod] = useState('qris')
  const [loading, setLoading] = useState(false)
  const [receiptImage, setReceiptImage] = useState(null)
  const [cardForm, setCardForm] = useState({ number: '', expiry: '', cvc: '' })
  const [timeLeft, setTimeLeft] = useState(300) // 5 minutes payment limit

  useEffect(() => {
    if (timeLeft <= 0) return
    const interval = setInterval(() => {
      setTimeLeft(p => p - 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [timeLeft])

  // Periodic polling to check if Admin has already verified/approved the account
  useEffect(() => {
    if (currentUser.status !== 'pending_verification') return

    const checkInterval = setInterval(() => {
      try {
        const latestUsersList = JSON.parse(localStorage.getItem('saas_users') || '[]')
        const currentInDb = latestUsersList.find(u => u.email.toLowerCase() === currentUser.email.toLowerCase())
        if (currentInDb && currentInDb.status === 'active') {
          // Admin approved! Update local sessions and redirect
          localStorage.setItem('saas_current_user', JSON.stringify(currentInDb))
          onPaymentSuccess(currentInDb)
          setView('payment-success')
          clearInterval(checkInterval)
        } else if (currentInDb && currentInDb.status === 'inactive') {
          // Admin rejected receipt! Reset status to let them re-upload
          setCurrentUser(currentInDb)
          localStorage.setItem('saas_current_user', JSON.stringify(currentInDb))
          alert("⚠️ Maaf, bukti transfer yang Anda kirimkan ditolak atau tidak valid. Silakan periksa kembali nominal transfer Anda dan upload bukti yang benar.")
        }
      } catch (err) {}
    }, 4000)

    return () => clearInterval(checkInterval)
  }, [currentUser, setView, onPaymentSuccess])

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price || 0)
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  // Handle actual file upload and read as data URL for live rendering
  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      setReceiptImage(event.target.result)
    }
    reader.readAsDataURL(file)
  }

  // Handle sending receipt to Admin
  const handleSendReceipt = () => {
    if (!receiptImage) {
      alert("Silakan pilih file bukti transfer Anda terlebih dahulu!")
      return
    }

    setLoading(true)
    setTimeout(() => {
      try {
        const currentActive = getLatestUser()
        const allUsers = JSON.parse(localStorage.getItem('saas_users') || '[]')

        // 1. Update user fields in db
        const updatedUser = { 
          ...currentActive, 
          status: 'pending_verification', 
          proofOfPayment: receiptImage,
          proofSubmittedAt: new Date().toISOString()
        }
        localStorage.setItem('saas_current_user', JSON.stringify(updatedUser))

        const updatedUsersList = allUsers.map(u => u.email.toLowerCase() === currentActive.email.toLowerCase() ? updatedUser : u)
        localStorage.setItem('saas_users', JSON.stringify(updatedUsersList))

        // 2. Log Pending Transaction in SaaS payments history
        const paymentsLog = JSON.parse(localStorage.getItem('saas_payments') || '[]')
        const newPayment = {
          id: `PAY-${Date.now().toString().slice(-6)}`,
          email: currentActive.email,
          companyName: currentActive.companyName,
          plan: selectedPlan ? selectedPlan.id : currentActive.plan || 'Starter',
          amount: selectedPlan ? selectedPlan.price : currentActive.price || 149000,
          method: 'QRIS_MANUAL',
          date: new Date().toISOString(),
          status: 'PENDING_VERIFICATION'
        }
        localStorage.setItem('saas_payments', JSON.stringify([newPayment, ...paymentsLog]))

        setCurrentUser(updatedUser)
        alert("Bukti transfer berhasil dikirim! Tim finance kami akan mencocokkan pembayaran Anda dalam waktu maks 15 menit.")
      } catch (err) {
        alert("Gagal memproses bukti transfer.")
      } finally {
        setLoading(false)
      }
    }, 1500)
  }

  // Skip step to directly activate (Sandbox Helper)
  const handleSimulatePaymentDirect = () => {
    setLoading(true)
    setTimeout(() => {
      try {
        const currentActive = getLatestUser()
        const allUsers = JSON.parse(localStorage.getItem('saas_users') || '[]')

        const cycle = currentActive.billingCycle || (selectedPlan ? selectedPlan.billingCycle : 'monthly')
        const expiry = new Date()
        if (cycle === 'yearly') {
          expiry.setFullYear(expiry.getFullYear() + 1)
        } else {
          expiry.setMonth(expiry.getMonth() + 1)
        }
        const expiresAtStr = expiry.toISOString()

        const updatedUser = { ...currentActive, status: 'active', proofOfPayment: null, expiresAt: expiresAtStr }
        localStorage.setItem('saas_current_user', JSON.stringify(updatedUser))

        const updatedUsersList = allUsers.map(u => u.email.toLowerCase() === currentActive.email.toLowerCase() ? updatedUser : u)
        localStorage.setItem('saas_users', JSON.stringify(updatedUsersList))

        const paymentsLog = JSON.parse(localStorage.getItem('saas_payments') || '[]')
        const newPayment = {
          id: `PAY-${Date.now().toString().slice(-6)}`,
          email: currentActive.email,
          companyName: currentActive.companyName,
          plan: selectedPlan ? selectedPlan.id : currentActive.plan || 'Starter',
          amount: selectedPlan ? selectedPlan.price : currentActive.price || 149000,
          method: 'SANDBOX',
          date: new Date().toISOString(),
          status: 'SUCCESS'
        }
        localStorage.setItem('saas_payments', JSON.stringify([newPayment, ...paymentsLog]))

        onPaymentSuccess(updatedUser)
        setView('payment-success')
      } catch (err) {
        setView('payment-failed')
      } finally {
        setLoading(false)
      }
    }, 1200)
  }

  const plan = selectedPlan || { id: 'Starter', name: 'Starter Plan', price: 149000, billingCycle: 'monthly' }

  // ── RENDER CASE 1: WAITING SCREEN (PENDING VERIFICATION) ──
  if (currentUser.status === 'pending_verification') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex items-center justify-center py-12 px-6 lg:px-8 relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-amber-500/10 rounded-full blur-[100px] -z-10 pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px] -z-10 pointer-events-none" />

        <div className="max-w-xl w-full bg-slate-900/60 border border-white/5 rounded-3xl p-8 backdrop-blur-xl shadow-2xl text-center space-y-6">
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shadow-lg shadow-amber-500/10 relative">
              <Icons.Clock className="w-8 h-8 animate-pulse" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-500 rounded-full animate-ping" />
            </div>
            <h2 className="text-xl font-extrabold text-white mt-5">Sedang Diverifikasi Admin</h2>
            <p className="text-xs text-slate-400 mt-1.5 max-w-sm">
              Terima kasih! Bukti transfer Anda sudah kami terima dan saat ini sedang dicocokkan dengan mutasi bank Jester Official oleh tim finance kami.
            </p>
          </div>

          {/* Stepper progress indicator */}
          <div className="p-5 rounded-2xl bg-slate-950/40 border border-white/5 text-left space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">Alur Verifikasi Akun</h3>
            
            <div className="space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center text-[10px] font-bold"><Icons.Check className="w-3.5 h-3.5" /></div>
                <div className="text-xs font-bold text-slate-300">Akun Berhasil Dibuat ({currentUser.companyName})</div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center text-[10px] font-bold"><Icons.Check className="w-3.5 h-3.5" /></div>
                <div className="text-xs font-bold text-slate-300">Bukti Transfer Berhasil Dikirim</div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-amber-500/10 border border-amber-500 text-amber-500 flex items-center justify-center text-[10px] font-bold animate-spin"><Icons.Loader2 className="w-3 h-3" /></div>
                <div className="text-xs font-bold text-amber-400">Verifikasi Mutasi Rekening Bank Jester</div>
              </div>

              <div className="flex items-center gap-3 opacity-40">
                <div className="w-5 h-5 rounded-full bg-white/10 text-white flex items-center justify-center text-[10px] font-bold">4</div>
                <div className="text-xs font-bold">Aktivasi Sesi & Dashboard FinReport</div>
              </div>
            </div>
          </div>

          <div className="bg-blue-500/5 border border-blue-500/10 p-4 rounded-xl text-left text-[11px] text-slate-400 leading-relaxed">
            💡 <strong>Informasi Keamanan:</strong> Sesi verifikasi ini otomatis terikat pada browser Anda. Anda boleh menutup tab atau keluar (logout) dari halaman ini kapan saja. Akun Anda akan otomatis aktif begitu pembayaran dikonfirmasi oleh Admin.
          </div>

          {/* Buttons to navigate or simulate (for testing) */}
          <div className="flex flex-col gap-2.5">
            {/* Simulation button to fast track approval */}
            <button 
              onClick={handleSimulatePaymentDirect}
              className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
            >
              Simulasikan Verifikasi Instan (Sandbox) <Icons.ChevronRight className="w-4 h-4 text-white/70 animate-bounce" />
            </button>

            <button 
              onClick={() => setView('landing')}
              className="w-full py-3 bg-white/[0.02] border border-white/10 hover:bg-white/5 text-slate-300 font-bold text-xs rounded-xl transition-all"
            >
              Kembali ke Beranda Landing Page
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── RENDER CASE 2: MAIN SCAN & UPLOAD CHECKOUT INTERFACE ──
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col justify-center py-12 px-6 lg:px-8 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] -z-10 pointer-events-none" />

      <div className="max-w-4xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Payment Methods Section */}
        <div className="md:col-span-7 bg-slate-900/50 border border-white/5 rounded-3xl p-8 backdrop-blur-md shadow-2xl space-y-6">
          <div className="flex justify-between items-center border-b border-white/5 pb-4">
            <div>
              <h2 className="text-xl font-bold text-white">Gerbang Pembayaran QRIS</h2>
              <p className="text-xs text-slate-400 mt-1">Pindai QRIS dan upload struk untuk aktivasi instan</p>
            </div>
            {timeLeft > 0 ? (
              <div className="bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-xl text-right">
                <span className="text-[9px] font-bold text-amber-500 uppercase block">BATAS TRANSFER</span>
                <span className="font-mono text-xs font-bold text-amber-400">{formatTime(timeLeft)}</span>
              </div>
            ) : (
              <span className="text-xs font-bold text-red-500 bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-xl">EXPIRED</span>
            )}
          </div>

          {/* Payment Method Selector Grid */}
          <div className="grid grid-cols-3 gap-3">
            <button 
              onClick={() => setPayMethod('qris')}
              className={`p-3.5 rounded-2xl border text-center space-y-2 flex flex-col items-center justify-center transition-all duration-300
                ${payMethod === 'qris' ? 'border-blue-500 bg-blue-500/10 text-white' : 'border-white/5 bg-white/[0.02] text-slate-400 hover:border-white/10'}`}
            >
              <Icons.QrCode className="w-5 h-5 text-blue-400" />
              <span className="text-[10px] font-bold">QRIS MANUAL</span>
            </button>

            <button 
              onClick={() => setPayMethod('cc')}
              className={`p-3.5 rounded-2xl border text-center space-y-2 flex flex-col items-center justify-center transition-all duration-300
                ${payMethod === 'cc' ? 'border-blue-500 bg-blue-500/10 text-white' : 'border-white/5 bg-white/[0.02] text-slate-400 hover:border-white/10'}`}
            >
              <Icons.CreditCard className="w-5 h-5 text-blue-400" />
              <span className="text-[10px] font-bold">CARD STRIPY</span>
            </button>

            <button 
              onClick={() => setPayMethod('va')}
              className={`p-3.5 rounded-2xl border text-center space-y-2 flex flex-col items-center justify-center transition-all duration-300
                ${payMethod === 'va' ? 'border-blue-500 bg-blue-500/10 text-white' : 'border-white/5 bg-white/[0.02] text-slate-400 hover:border-white/10'}`}
            >
              <Icons.Smartphone className="w-5 h-5 text-blue-400" />
              <span className="text-[10px] font-bold">E-WALLET / VA</span>
            </button>
          </div>

          {/* Conditional Payment Views */}
          {payMethod === 'qris' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl border border-white/5 bg-white/[0.01] flex flex-col items-center text-center space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded-full text-blue-400 uppercase tracking-wider inline-block">MERCHANT VERIFIED</span>
                  <h3 className="font-extrabold text-sm text-white mt-1">Scan QRIS Resmi</h3>
                  <p className="text-[11px] text-slate-400">Silakan pindai kode QRIS di bawah ini dengan aplikasi perbankan atau e-wallet Anda:</p>
                </div>

                {/* QRIS Image display of public/qris.jpg */}
                <div className="w-52 h-[270px] bg-white p-2.5 rounded-2xl shadow-xl flex items-center justify-center border border-gray-100 relative overflow-hidden select-none">
                  <img 
                    src="/qris.jpg" 
                    alt="QRIS Jester Official" 
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=JesterOfficialTandesNMIDID1025369062944';
                    }}
                  />
                </div>

                <div className="text-left bg-slate-950/40 border border-white/5 p-4 rounded-xl space-y-2 w-full text-xs">
                  <div className="flex items-start gap-2.5 text-[10px] text-slate-400">
                    <span className="w-4 h-4 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold text-[9px] flex-shrink-0">1</span>
                    <span>Buka m-banking Anda atau E-Wallet (GoPay, Dana, LinkAja, ShopeePay).</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-[10px] text-slate-400">
                    <span className="w-4 h-4 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold text-[9px] flex-shrink-0">2</span>
                    <span>Pindai QR-Code di atas dan verifikasi nama merchant: <strong>JESTER OFFICIAL, TANDES</strong>.</span>
                  </div>
                </div>
              </div>

              {/* 📸 MANDATORY RECEIPT UPLOAD CONTAINER ── */}
              <div className="p-6 rounded-2xl border border-dashed border-slate-700 bg-slate-950/20 space-y-4">
                <div>
                  <h3 className="font-extrabold text-sm text-white flex items-center gap-1.5">
                    <Icons.Camera className="w-4 h-4 text-blue-400" /> Unggah Bukti Transfer
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1">Harap lampirkan screenshot struk pembayaran untuk dicocokkan dengan rekening kami</p>
                </div>

                <div className="flex flex-col items-center justify-center">
                  {receiptImage ? (
                    <div className="space-y-3 w-full">
                      <div className="relative w-full max-h-48 rounded-xl overflow-hidden border border-white/10 bg-slate-900 flex items-center justify-center p-2 select-none">
                        <img src={receiptImage} alt="Bukti Transfer" className="max-h-40 object-contain rounded" />
                        <button 
                          onClick={() => setReceiptImage(null)}
                          className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors shadow-lg"
                          title="Hapus gambar"
                        >
                          <Icons.Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[10px] text-emerald-400 font-semibold text-center flex items-center justify-center gap-1">
                        <Icons.CheckCircle className="w-3.5 h-3.5" /> File berhasil dipilih! Klik tombol kirim bukti dibawah.
                      </p>
                    </div>
                  ) : (
                    <label className="w-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-white/5 hover:border-blue-500/40 bg-white/[0.01] hover:bg-blue-500/[0.01] rounded-xl cursor-pointer transition-all duration-300">
                      <Icons.UploadCloud className="w-8 h-8 text-blue-400/80 mb-2" />
                      <span className="text-xs font-bold text-slate-300">Pilih / Seret Foto Bukti Pembayaran</span>
                      <span className="text-[10px] text-slate-500 mt-0.5">Mendukung format JPG, PNG (Maks 3MB)</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleFileChange} 
                        className="hidden" 
                      />
                    </label>
                  )}
                </div>

                {/* Confirm upload receipt */}
                {receiptImage && (
                  <button
                    onClick={handleSendReceipt}
                    disabled={loading}
                    className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/10 flex items-center justify-center gap-2 transition-all"
                  >
                    {loading ? (
                      <Icons.Loader2 className="w-4 h-4 animate-spin text-white" />
                    ) : (
                      <>Kirim Bukti Pembayaran Ke Admin <Icons.Send className="w-3.5 h-3.5 text-white/80" /></>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}

          {payMethod === 'cc' && (
            <div className="space-y-4 bg-white/[0.01] border border-white/5 p-6 rounded-2xl">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-300">Stripe Card Integration (Simulated)</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1.5">No. Kartu Kredit / Debit</label>
                  <input 
                    type="text" 
                    placeholder="4111 2222 3333 4444" 
                    className="input-field text-xs font-mono"
                    value={cardForm.number}
                    onChange={e => setCardForm(p => ({ ...p, number: e.target.value.replace(/\D/g, '') }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1.5">Masa Berlaku</label>
                    <input 
                      type="text" 
                      placeholder="MM/YY" 
                      className="input-field text-xs font-mono"
                      value={cardForm.expiry}
                      onChange={e => setCardForm(p => ({ ...p, expiry: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1.5">CVC / CVV</label>
                    <input 
                      type="password" 
                      placeholder="123" 
                      maxLength="3" 
                      className="input-field text-xs font-mono"
                      value={cardForm.cvc}
                      onChange={e => setCardForm(p => ({ ...p, cvc: e.target.value.replace(/\D/g, '') }))}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {payMethod === 'va' && (
            <div className="p-6 rounded-2xl border border-white/5 bg-white/[0.01] space-y-4">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-300">Xendit VA / E-Wallet Simulation</h3>
              <div className="space-y-3 text-xs text-slate-400">
                <p>Setelah mengklik tombol konfirmasi di bawah, sistem akan secara otomatis meluncurkan web-view Xendit Sandbox untuk simulasi Virtual Account (BCA, Mandiri, BNI) atau E-Wallet (OVO, GoPay, Dana) terintegrasi.</p>
                <div className="p-4 rounded-xl bg-slate-950/40 border border-white/5 flex justify-between items-center text-white">
                  <span className="font-semibold">Simulasi Provider:</span>
                  <span className="font-mono text-blue-400 font-bold">XENDIT INDONESIA</span>
                </div>
              </div>
            </div>
          )}

          {/* Direct Simulation for testing without file upload */}
          {!receiptImage && (
            <div className="pt-2">
              <button 
                onClick={handleSimulatePaymentDirect}
                disabled={loading || timeLeft <= 0}
                className="w-full justify-center py-3 font-bold text-[10px] rounded-xl border border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 text-blue-400 hover:text-blue-300 transition-all flex items-center gap-1.5"
              >
                {loading ? (
                  <Icons.Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <>Bypass & Simulasikan Pembayaran Berhasil Instan (Sandbox) <Icons.Check className="w-3 h-3 text-emerald-400" /></>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Invoice Summary Panel */}
        <div className="md:col-span-5 bg-slate-900/50 border border-white/5 rounded-3xl p-6 backdrop-blur-md shadow-2xl space-y-6">
          <h3 className="font-extrabold text-sm text-white mb-2 flex items-center gap-2 pb-3 border-b border-white/5">
            <Icons.FileText className="w-4 h-4 text-blue-400" /> Ringkasan Tagihan
          </h3>

          <div className="space-y-4 text-xs">
            <div className="flex justify-between py-1 border-b border-white/5">
              <span className="text-slate-400">Perusahaan:</span>
              <span className="font-bold text-white truncate max-w-[150px]">{currentUser.companyName}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/5">
              <span className="text-slate-400">Email Admin:</span>
              <span className="font-bold text-white truncate max-w-[150px]">{currentUser.email}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/5">
              <span className="text-slate-400">Paket:</span>
              <span className="font-extrabold text-blue-400">{plan.name}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/5">
              <span className="text-slate-400">Siklus Billing:</span>
              <span className="font-bold text-white uppercase tracking-wider">{plan.billingCycle === 'yearly' ? 'Tahunan' : 'Bulanan'}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/5">
              <span className="text-slate-400">Subtotal:</span>
              <span className="font-bold text-white font-mono">{formatPrice(plan.price)}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/5">
              <span className="text-slate-400">Biaya Transfer:</span>
              <span className="font-bold text-emerald-400 font-mono">Rp 0 (FREE)</span>
            </div>

            <div className="flex justify-between items-center pt-3 text-sm font-extrabold text-white">
              <span>TOTAL TAGIHAN:</span>
              <span className="font-mono text-blue-400 text-base">{formatPrice(plan.price)}</span>
            </div>
          </div>

          <div className="pt-2">
            <button 
              type="button" 
              onClick={() => {
                const cancel = window.confirm("Apakah Anda yakin ingin membatalkan transaksi pembayaran ini?")
                if (cancel) setView('landing')
              }}
              className="w-full py-3 hover:bg-white/5 border border-white/10 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-all"
            >
              Batalkan Transaksi
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
