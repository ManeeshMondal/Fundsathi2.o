export const inr = (amount: number, compact = false) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
  notation: compact ? 'compact' : 'standard',
}).format(amount)

export const numberIn = (value: number) => new Intl.NumberFormat('en-IN').format(value)

export const shortDate = (date: string) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(new Date(date))

export const relativeDays = (date: string) => Math.round((new Date(date).getTime() - Date.now()) / 86400000)

export const csvDownload = (filename: string, rows: (string | number)[][]) => {
  const contents = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\r\n')
  const blob = new Blob([contents], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
