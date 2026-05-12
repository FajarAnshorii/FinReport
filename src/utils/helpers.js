// =============================================
//  HELPER FUNCTIONS — FORMATTING & UTILS
// =============================================

export const formatCurrency = (value, currency = 'USD') => {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
  return formatted
}

export const formatNumber = (value) => {
  return new Intl.NumberFormat('en-US').format(value)
}

export const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date)
}

export const formatShortDate = (dateStr) => {
  const date = new Date(dateStr)
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date)
}

export const getStatusColor = (status) => {
  switch (status) {
    case 'Paid': return 'badge-paid'
    case 'Pending': return 'badge-pending'
    case 'Cancelled': return 'badge-cancelled'
    default: return 'badge-pending'
  }
}

export const getChangePercent = (current, previous) => {
  if (!previous) return 0
  return (((current - previous) / previous) * 100).toFixed(1)
}

export const getRandomId = () => Math.random().toString(36).substring(2, 9)

export const exportToCSV = (data, filename) => {
  const headers = Object.keys(data[0]).join(',')
  const rows = data.map(row => Object.values(row).join(','))
  const csv = [headers, ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export const printPage = () => {
  window.print()
}

export const generatePDF = (data, title) => {
  // Simple print-based PDF (browser print dialog)
  const printWindow = window.open('', '_blank')
  printWindow.document.write(`
    <html><head><title>${title}</title>
    <style>
      body { font-family: 'Inter', Arial, sans-serif; padding: 40px; }
      h1 { color: #0f2557; font-size: 24px; }
      table { width: 100%; border-collapse: collapse; margin-top: 20px; }
      th, td { border: 1px solid #e5e7eb; padding: 10px; text-align: left; font-size: 13px; }
      th { background: #f8fafc; font-weight: 600; }
      .badge { padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600; }
      .paid { background: #d1fae5; color: #065f46; }
      .pending { background: #fef3c7; color: #92400e; }
      .cancelled { background: #fee2e2; color: #991b1b; }
    </style></head><body>
    <h1>${title}</h1>
    <p>Generated: ${new Date().toLocaleDateString()}</p>
    <table>
      <thead><tr>${Object.keys(data[0]).map(k => `<th>${k}</th>`).join('')}</tr></thead>
      <tbody>${data.map(row => `<tr>${Object.values(row).map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></body></html>
  `)
  printWindow.document.close()
  printWindow.print()
}