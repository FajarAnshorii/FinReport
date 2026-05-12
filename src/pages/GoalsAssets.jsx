import React, { useState, useEffect } from 'react'
import * as Icons from 'lucide-react'
import { useData } from '../context/DataContext'
import { useCurrency } from '../context/CurrencyContext'
import { useActivity } from '../context/ActivityContext'

function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000)
    return () => clearTimeout(t)
  }, [onClose])
  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4.5 py-3 rounded-2xl shadow-2xl border backdrop-blur-md animate-slide-up
      bg-white/90 dark:bg-gray-900/90 border-gray-100 dark:border-gray-800">
      {type === 'success' ? (
        <Icons.CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 flex-shrink-0" />
      ) : (
        <Icons.AlertCircle className="w-4.5 h-4.5 text-red-500 flex-shrink-0" />
      )}
      <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">{message}</span>
      <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400">
        <Icons.X className="w-3 h-3" />
      </button>
    </div>
  )
}

export default function GoalsAssets() {
  const { savingsGoals, addSavingsGoal, updateSavingsGoal, deleteSavingsGoal, fixedAssets, addFixedAsset, deleteFixedAsset } = useData()
  const { formatCurrency, exchangeRate, currencyInfo } = useCurrency()
  const { logActivity } = useActivity()

  const [toast, setToast] = useState(null)
  const showToast = (message, type = 'success') => setToast({ message, type })

  // 1. Savings Goal State
  const [showGoalModal, setShowGoalModal] = useState(false)
  const [goalForm, setGoalForm] = useState({ name: '', target: '', current: '' })

  // 2. Fixed Asset State
  const [showAssetModal, setShowAssetModal] = useState(false)
  const [assetForm, setAssetForm] = useState({ name: '', cost: '', purchaseDate: new Date().toISOString().split('T')[0], usefulLife: '4', salvageValue: '0' })

  // 3. Increment Fund State
  const [fundingGoalId, setFundingGoalId] = useState(null)
  const [fundingAmount, setFundingAmount] = useState('')

  // Savings Goal Actions
  const handleGoalSubmit = (e) => {
    e.preventDefault()
    if (!goalForm.name || !goalForm.target) {
      showToast('Mohon lengkapi seluruh kolom wajib!', 'error')
      return
    }

    const usdTarget = parseFloat(goalForm.target) / exchangeRate
    const usdCurrent = (parseFloat(goalForm.current) || 0) / exchangeRate

    addSavingsGoal({
      name: goalForm.name,
      target: usdTarget,
      current: usdCurrent
    })

    logActivity('CATEGORY_ADD', `Menambah target dana tabungan "${goalForm.name}" dengan target ${formatCurrency(usdTarget)}`)
    showToast('Target tabungan baru berhasil ditambahkan!')
    setShowGoalModal(false)
    setGoalForm({ name: '', target: '', current: '' })
  }

  const handleAddFunds = (e) => {
    e.preventDefault()
    if (!fundingAmount || !fundingGoalId) return

    const goal = savingsGoals.find(g => g.id === fundingGoalId)
    if (!goal) return

    const usdAdd = parseFloat(fundingAmount) / exchangeRate
    const newCurrent = goal.current + usdAdd

    updateSavingsGoal(fundingGoalId, { current: Math.min(goal.target, newCurrent) })
    logActivity('TRANSACTION_ADD', `Menabung dana sebesar ${formatCurrency(usdAdd)} untuk target "${goal.name}"`)
    showToast('Dana berhasil ditabung!')
    setFundingGoalId(null)
    setFundingAmount('')
  }

  // Fixed Asset Actions
  const handleAssetSubmit = (e) => {
    e.preventDefault()
    if (!assetForm.name || !assetForm.cost || !assetForm.purchaseDate || !assetForm.usefulLife) {
      showToast('Mohon lengkapi seluruh kolom wajib!', 'error')
      return
    }

    const usdCost = parseFloat(assetForm.cost) / exchangeRate
    const usdSalvage = (parseFloat(assetForm.salvageValue) || 0) / exchangeRate

    addFixedAsset({
      name: assetForm.name,
      cost: usdCost,
      purchaseDate: assetForm.purchaseDate,
      usefulLife: parseInt(assetForm.usefulLife),
      salvageValue: usdSalvage
    })

    logActivity('CATEGORY_ADD', `Mendaftarkan aset inventaris baru "${assetForm.name}" seharga ${formatCurrency(usdCost)}`)
    showToast('Aset inventaris baru berhasil didaftarkan!')
    setShowAssetModal(false)
    setAssetForm({ name: '', cost: '', purchaseDate: new Date().toISOString().split('T')[0], usefulLife: '4', salvageValue: '0' })
  }

  const handleDeleteAsset = (id, name) => {
    if (window.confirm(`Yakin ingin menghapus aset "${name}" dari inventaris?`)) {
      deleteFixedAsset(id)
      logActivity('TRANSACTION_DELETE', `Menghapus aset "${name}" dari catatan inventaris`)
      showToast('Aset berhasil dihapus.')
    }
  }

  // Straight Line Depreciation Math Engine
  const calculateDepreciation = (asset) => {
    const cost = asset.cost
    const salvage = asset.salvageValue || 0
    const lifeInYears = asset.usefulLife
    const purchaseDate = new Date(asset.purchaseDate)
    const today = new Date()

    // Yearly straight-line depreciation value
    const yearlyDep = (cost - salvage) / lifeInYears

    // Calculate days elapsed since purchase
    const diffTime = Math.max(0, today - purchaseDate)
    const daysElapsed = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    const yearsElapsed = daysElapsed / 365

    // Accumulated depreciation so far
    const accDep = Math.min(cost - salvage, yearlyDep * yearsElapsed)
    const bookValue = Math.max(salvage, cost - accDep)

    return {
      yearlyDep,
      accDep,
      bookValue
    }
  }

  return (
    <div className="space-y-6 p-4 lg:p-6">
      {/* SECTION 1: SAVINGS GOALS */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-base text-gray-900 dark:text-white">Target Tabungan Investasi & Proyek</h2>
            <p className="text-xs text-gray-400 mt-0.5">Alokasikan sisa laba kas untuk rencana ekspansi jangka panjang perusahaan</p>
          </div>
          <button onClick={() => setShowGoalModal(true)} className="btn-primary text-xs">
            <Icons.Target className="w-3.5 h-3.5" /> Tambah Target Dana
          </button>
        </div>

        {savingsGoals.length === 0 ? (
          <div className="card p-8 text-center py-12">
            <Icons.PieChart className="w-12 h-12 text-gray-200 dark:text-gray-800 mx-auto mb-3 animate-bounce" />
            <p className="text-xs text-gray-400 font-bold">Belum ada target tabungan aktif. Klik tombol di atas untuk merencanakan ekspansi!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savingsGoals.map(goal => {
              const pct = Math.min(100, (goal.current / goal.target) * 100)
              return (
                <div key={goal.id} className="card p-5 space-y-4 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider">Target Dana</h4>
                      <h3 className="font-bold text-sm text-gray-900 dark:text-white mt-0.5">{goal.name}</h3>
                    </div>
                    <span className="text-xs font-mono font-extrabold text-blue-600 dark:text-blue-400">{pct.toFixed(0)}%</span>
                  </div>

                  {/* Horizontal visual indicator bar */}
                  <div className="space-y-1.5">
                    <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-bold text-gray-400">
                      <span>{formatCurrency(goal.current)}</span>
                      <span>Target: {formatCurrency(goal.target)}</span>
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button 
                      onClick={() => setFundingGoalId(goal.id)}
                      className="px-2.5 py-1.5 text-[10px] font-extrabold bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 border border-blue-100 dark:border-blue-900/10 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-lg flex items-center gap-1 transition-all"
                    >
                      <Icons.Coins className="w-3.5 h-3.5" /> Tambah Dana Tabungan
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* SECTION 2: FIXED ASSETS DEPRECIATION */}
      <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-base text-gray-900 dark:text-white">Penyusutan Nilai Aset Tetap (Depresiasi)</h2>
            <p className="text-xs text-gray-400 mt-0.5">Pantau penurunan nilai barang inventaris fisik secara periodik menggunakan standar garis lurus akuntansi</p>
          </div>
          <button onClick={() => setShowAssetModal(true)} className="btn-primary text-xs bg-indigo-600 hover:bg-indigo-700 border-indigo-700">
            <Icons.Laptop className="w-3.5 h-3.5" /> Daftarkan Aset Baru
          </button>
        </div>

        {fixedAssets.length === 0 ? (
          <div className="card p-8 text-center py-12">
            <Icons.Layers className="w-12 h-12 text-gray-200 dark:text-gray-800 mx-auto mb-3" />
            <p className="text-xs text-gray-400 font-bold">Belum ada aset inventaris yang didaftarkan. Daftarkan aset fisik Anda untuk melacak penurunan nilai buku!</p>
          </div>
        ) : (
          <div className="card p-5">
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nama Aset Fisik</th>
                    <th>Tanggal Beli</th>
                    <th>Harga Perolehan</th>
                    <th>Umur Ekonomis</th>
                    <th>Penyusutan / Thn</th>
                    <th>Akumulasi Penyusutan</th>
                    <th>Nilai Buku Saat Ini</th>
                    <th className="text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {fixedAssets.map(asset => {
                    const { yearlyDep, accDep, bookValue } = calculateDepreciation(asset)
                    return (
                      <tr key={asset.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/10">
                        <td>
                          <div className="flex items-center gap-2">
                            <Icons.Package className="w-4 h-4 text-gray-400 flex-shrink-0" />
                            <span className="font-bold text-xs text-gray-900 dark:text-white">{asset.name}</span>
                          </div>
                        </td>
                        <td className="text-xs text-gray-500 font-mono whitespace-nowrap">{new Date(asset.purchaseDate).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</td>
                        <td className="text-xs text-gray-800 dark:text-gray-200 font-semibold">{formatCurrency(asset.cost)}</td>
                        <td className="text-xs text-gray-500 font-bold">{asset.usefulLife} Tahun</td>
                        <td className="text-xs text-red-500 font-medium">({formatCurrency(yearlyDep)})</td>
                        <td className="text-xs text-red-600 font-bold">({formatCurrency(accDep)})</td>
                        <td className="text-xs text-emerald-600 dark:text-emerald-400 font-extrabold">{formatCurrency(bookValue)}</td>
                        <td className="text-right">
                          <button 
                            onClick={() => handleDeleteAsset(asset.id, asset.name)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                            title="Hapus Aset"
                          >
                            <Icons.Trash className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* FUNDING DANA MODAL */}
      {fundingGoalId && (
        <div className="modal-overlay" onClick={() => setFundingGoalId(null)}>
          <div className="modal-content max-w-sm p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">Alokasikan Dana Tabungan</h3>
              <button onClick={() => setFundingGoalId(null)} className="p-1 rounded-lg hover:bg-gray-100 text-gray-400"><Icons.X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleAddFunds} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Jumlah Setor Dana ({currencyInfo.code})</label>
                <input 
                  type="number" 
                  className="input-field text-xs" 
                  placeholder="0" 
                  value={fundingAmount}
                  onChange={e => setFundingAmount(e.target.value)}
                  required 
                  min="1"
                />
              </div>
              <div className="flex gap-2.5">
                <button type="button" onClick={() => setFundingGoalId(null)} className="btn-secondary flex-1 py-2">Batal</button>
                <button type="submit" className="btn-primary flex-1 justify-center py-2">Setor Dana</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD TARGET SAVINGS DANA MODAL */}
      {showGoalModal && (
        <div className="modal-overlay" onClick={() => setShowGoalModal(false)}>
          <div className="modal-content max-w-md p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-sm text-gray-900 dark:text-white">Tambah Target Investasi Baru</h3>
                <p className="text-[11px] text-gray-400">Rencanakan alokasi keuangan masa depan</p>
              </div>
              <button onClick={() => setShowGoalModal(false)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><Icons.X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleGoalSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Nama Rencana / Proyek Investasi</label>
                <input 
                  type="text" 
                  className="input-field text-xs" 
                  placeholder="Contoh: Pembelian Kantor Baru / Dana R&D" 
                  value={goalForm.name}
                  onChange={e => setGoalForm(p => ({ ...p, name: e.target.value }))}
                  required 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Target Dana ({currencyInfo.code})</label>
                  <input 
                    type="number" 
                    className="input-field text-xs" 
                    placeholder="0" 
                    value={goalForm.target}
                    onChange={e => setGoalForm(p => ({ ...p, target: e.target.value }))}
                    required 
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Tabungan Awal (Opsional)</label>
                  <input 
                    type="number" 
                    className="input-field text-xs" 
                    placeholder="0" 
                    value={goalForm.current}
                    onChange={e => setGoalForm(p => ({ ...p, current: e.target.value }))}
                    min="0"
                  />
                </div>
              </div>
              <div className="flex gap-2.5 pt-2">
                <button type="button" onClick={() => setShowGoalModal(false)} className="btn-secondary flex-1">Batal</button>
                <button type="submit" className="btn-primary flex-1 justify-center">Simpan Rencana</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD INVENTORY ASSET MODAL */}
      {showAssetModal && (
        <div className="modal-overlay" onClick={() => setShowAssetModal(false)}>
          <div className="modal-content max-w-md p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-sm text-gray-900 dark:text-white">Daftarkan Aset Inventaris Baru</h3>
                <p className="text-[11px] text-gray-400">Pencatatan aset tetap penunjang operasional perusahaan</p>
              </div>
              <button onClick={() => setShowAssetModal(false)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><Icons.X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleAssetSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Nama Barang Aset</label>
                <input 
                  type="text" 
                  className="input-field text-xs" 
                  placeholder="Contoh: Laptop Apple MacBook Pro 14'" 
                  value={assetForm.name}
                  onChange={e => setAssetForm(p => ({ ...p, name: e.target.value }))}
                  required 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Harga Perolehan ({currencyInfo.code})</label>
                  <input 
                    type="number" 
                    className="input-field text-xs" 
                    placeholder="0" 
                    value={assetForm.cost}
                    onChange={e => setAssetForm(p => ({ ...p, cost: e.target.value }))}
                    required 
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Tanggal Pembelian</label>
                  <input 
                    type="date" 
                    className="input-field text-xs" 
                    value={assetForm.purchaseDate}
                    onChange={e => setAssetForm(p => ({ ...p, purchaseDate: e.target.value }))}
                    required 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Umur Ekonomis (Tahun)</label>
                  <select 
                    className="input-field text-xs"
                    value={assetForm.usefulLife}
                    onChange={e => setAssetForm(p => ({ ...p, usefulLife: e.target.value }))}
                    required
                  >
                    <option value="2">2 Tahun (Alat Elektronik Ringan)</option>
                    <option value="4">4 Tahun (Komputer / Laptop)</option>
                    <option value="8">8 Tahun (Kendaraan / Mobil / Motor)</option>
                    <option value="16">16 Tahun (Gedung Kantor / Properti)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Nilai Residu Sisa ({currencyInfo.code})</label>
                  <input 
                    type="number" 
                    className="input-field text-xs" 
                    placeholder="0" 
                    value={assetForm.salvageValue}
                    onChange={e => setAssetForm(p => ({ ...p, salvageValue: e.target.value }))}
                    min="0"
                  />
                </div>
              </div>
              <div className="flex gap-2.5 pt-2">
                <button type="button" onClick={() => setShowAssetModal(false)} className="btn-secondary flex-1">Batal</button>
                <button type="submit" className="btn-primary flex-1 justify-center bg-indigo-600 hover:bg-indigo-700 border-indigo-700">Daftarkan Aset</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
