import { useMemo, useState } from 'react'
import { ArrowDownToLine, CheckCircle2, Download, FileText, RotateCcw } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Badge, Button, DataTable, FormField, Modal, Panel } from '../components/ui'
import { InvestorLink, PageHeader } from '../components/AppShell'
import { useToast } from '../components/Toast'
import { useAppStore } from '../store/useAppStore'
import { csvDownload, inr, numberIn, shortDate } from '../utils/format'

function RedemptionForm({ investors, onCancel, onSave }: {
  investors: ReturnType<typeof useAppStore.getState>['investors']
  onCancel: () => void
  onSave: (investorId: string, amount: number) => void
}) {
  const [investorId, setInvestorId] = useState(investors[0]?.id ?? '')
  const [scope, setScope] = useState<'Full' | 'Partial'>('Full')
  const [partialAmount, setPartialAmount] = useState('')
  const [error, setError] = useState('')
  const investor = investors.find((item) => item.id === investorId)
  const amount = scope === 'Full' ? investor?.aum ?? 0 : Number(partialAmount)

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!investor) {
      setError('Select an investor before raising a request.')
      return
    }
    if (!Number.isSafeInteger(amount) || amount <= 0 || amount > investor.aum) {
      setError(`Enter a whole-rupee amount greater than zero and no more than ${inr(investor.aum)}.`)
      return
    }
    onSave(investor.id, amount)
  }

  return <form className="form-stack" onSubmit={submit}>
    <FormField label="Investor">
      <select value={investorId} onChange={(event) => { setInvestorId(event.target.value); setError('') }} required>
        {investors.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.id}</option>)}
      </select>
    </FormField>
    <FormField label="Redemption type">
      <select value={scope} onChange={(event) => { setScope(event.target.value as 'Full' | 'Partial'); setError('') }}>
        <option value="Full">Full portfolio value</option>
        <option value="Partial">Partial amount</option>
      </select>
    </FormField>
    {scope === 'Partial' && <FormField label="Requested amount (₹)" hint={investor ? `Available demo portfolio value: ${inr(investor.aum)}` : undefined}>
      <input type="number" min="1" max={investor?.aum ?? undefined} step="1" value={partialAmount} onChange={(event) => { setPartialAmount(event.target.value); setError('') }} placeholder="Enter whole rupees" required />
    </FormField>}
    <div className="redemption-summary">
      <span>Request amount</span>
      <strong>{investor ? inr(amount) : 'Select an investor'}</strong>
      <small>This is a workflow request against synthetic portfolio values, not a transaction quote.</small>
    </div>
    {error && <div className="form-error">{error}</div>}
    <div className="demo-footnote"><CheckCircle2 size={13} /> Raising this request only creates a high-priority task. It does not submit a redemption or move money.</div>
    <div className="modal-actions"><Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button><Button type="submit" disabled={!investors.length}>Raise redemption task</Button></div>
  </form>
}

export default function Payments() {
  const { payments, investors, retryPayment, addTask } = useAppStore()
  const { notify } = useToast()
  const [filter, setFilter] = useState('All statuses')
  const [month, setMonth] = useState('All dates')
  const [selected, setSelected] = useState<(typeof payments)[number] | undefined>()
  const [redemptionOpen, setRedemptionOpen] = useState(false)
  const investorById = useMemo(() => new Map(investors.map((item) => [item.id, item])), [investors])
  const visible = payments.filter((payment) => (filter === 'All statuses' || payment.status === filter) && (month === 'All dates' || payment.date.slice(0, 7) === month)).sort((a, b) => b.date.localeCompare(a.date))
  const successful = payments.filter((payment) => payment.status === 'Successful')
  const failed = payments.filter((payment) => payment.status === 'Failed')
  const pending = payments.filter((payment) => payment.status === 'Pending')
  const monthData = Array.from({ length: 6 }, (_, index) => {
    const now = new Date()
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    const label = new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date)
    const records = payments.filter((item) => item.date.slice(0, 7) === key)
    return { label, successful: records.filter((item) => item.status === 'Successful').length, failed: records.filter((item) => item.status === 'Failed').length }
  })
  const months = [...new Set(payments.map((item) => item.date.slice(0, 7)))].sort().reverse()
  const raiseRedemptionTask = (investorId: string, amount: number) => {
    const investor = investorById.get(investorId)
    if (!investor) {
      notify('Could not create the redemption task because the investor was not found.', 'info')
      return
    }
    const now = new Date()
    const dueDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    addTask({
      id: `TASK-REDEMPTION-${Date.now()}`,
      title: `Redemption request · ${inr(amount)}`,
      investorId,
      priority: 'High',
      dueDate,
      status: 'To do',
      assignee: 'You',
      category: 'Redemption',
    })
    setRedemptionOpen(false)
    notify(`High-priority redemption task created for ${investor.name}.`)
  }
  const downloadReceipt = (payment: (typeof payments)[number]) => {
    const investor = investorById.get(payment.investorId)
    const text = `FundSaathi AI Demo Receipt\n\nReceipt reference: ${payment.id}\nInvestor: ${investor?.name ?? 'Unknown'}\nDate: ${payment.date}\nAmount: ${inr(payment.amount)}\nStatus: ${payment.status}\nPayment method: ${payment.method}\n\nDEMO ONLY — no actual financial transaction was processed.`
    const anchor = document.createElement('a')
    anchor.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
    anchor.download = `${payment.id}-demo-receipt.txt`
    anchor.click()
    URL.revokeObjectURL(anchor.href)
    notify('Demo receipt downloaded.')
  }
  const exportCsv = () => { csvDownload('fundsaathi-payments.csv', [['Payment ID', 'Investor', 'Date', 'Amount INR', 'Status', 'Method'], ...visible.map((item) => [item.id, investorById.get(item.investorId)?.name ?? '', item.date, item.amount, item.status, item.method])]); notify(`Exported ${visible.length} payment records.`) }
  return <div className="page-stack">
    <PageHeader eyebrow="PAYMENT OPERATIONS · DEMO DATA" title="SIP payments" subtitle="Review simulated payment activity and keep track of follow-ups. No actual transactions are processed." actions={<><Button variant="secondary" onClick={() => setRedemptionOpen(true)}>Redemption request</Button><Button variant="secondary" onClick={exportCsv}><Download size={15} /> Export CSV</Button></>} />
    <div className="metric-grid metric-grid-compact"><div className="mini-metric"><span>Successful payments</span><strong className="text-green">{numberIn(successful.length)}</strong><small>{inr(successful.reduce((sum, item) => sum + item.amount, 0), true)} recorded in demo data</small></div><div className="mini-metric mini-metric-amber"><span>Pending</span><strong>{numberIn(pending.length)}</strong><small>Demo retry states or in progress</small></div><div className="mini-metric mini-metric-red"><span>Failed payments</span><strong>{numberIn(failed.length)}</strong><small>Review with the investor</small></div><div className="mini-metric"><span>Average SIP instalment</span><strong>{inr(payments.length ? Math.round(payments.reduce((sum, item) => sum + item.amount, 0) / payments.length) : 0)}</strong><small>Across {numberIn(payments.length)} payment records</small></div></div>
    <Panel title="Monthly payment activity" subtitle="Successful and failed simulated instalments"><div className="payment-chart-legend"><span><i className="legend-teal" /> Successful</span><span><i className="legend-red" /> Failed</span><span className="muted">Last six months</span></div><div className="chart-wrap chart-medium"><ResponsiveContainer width="100%" height="100%"><BarChart data={monthData} margin={{ left: -18, right: 12, top: 10, bottom: 0 }}><CartesianGrid stroke="#edf0f5" vertical={false} /><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#8b94a7', fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#8b94a7', fontSize: 10 }} /><Tooltip /><Bar dataKey="successful" name="Successful" stackId="a" fill="#40b8a2" radius={[0, 0, 0, 0]} /><Bar dataKey="failed" name="Failed" stackId="a" fill="#ed7380" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></Panel>
    <Panel title="Payment history" subtitle="Transaction records are synthetic; use retry to simulate an operational follow-up." className="table-panel">
      <div className="table-toolbar"><span className="table-search static-search">{filter === 'All statuses' ? 'All payments' : `${filter} payments`}</span><div className="filter-row"><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>All statuses</option><option>Successful</option><option>Pending</option><option>Failed</option></select><select value={month} onChange={(event) => setMonth(event.target.value)}><option>All dates</option>{months.map((value) => <option key={value} value={value}>{new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(new Date(`${value}-01`))}</option>)}</select></div></div>
      <DataTable headers={['Reference', 'Investor', 'Date', 'Amount', 'Method', 'Status', 'Actions']}>
        {visible.slice(0, 80).map((payment) => <tr key={payment.id}><td><button className="reference-button" onClick={() => setSelected(payment)}>{payment.id}</button></td><td><InvestorLink investor={investorById.get(payment.investorId)} /></td><td>{shortDate(payment.date)}</td><td><b>{inr(payment.amount)}</b></td><td>{payment.method}</td><td><Badge tone={payment.status === 'Successful' ? 'green' : payment.status === 'Failed' ? 'red' : 'amber'}>{payment.status}</Badge></td><td><div className="row-actions">{payment.status === 'Failed' && <button title="Simulate retry" onClick={() => { retryPayment(payment.id); notify('Retry marked pending in demo. No payment was submitted.') }}><RotateCcw size={15} /></button>}<button title="View demo receipt" onClick={() => setSelected(payment)}><FileText size={15} /></button></div></td></tr>)}
      </DataTable>{!visible.length && <div className="no-results">No payments match this filter.</div>}
      {visible.length > 80 && <div className="table-caption"><span>Showing 80 of {numberIn(visible.length)} records</span></div>}
    </Panel>
    <div className="demo-footnote"><CheckCircle2 size={13} /> All records, statuses, retries and receipts on this screen are simulated. No actual money movement or payment processing occurs.</div>
    <Modal open={redemptionOpen} onClose={() => setRedemptionOpen(false)} title="Raise a redemption request"><RedemptionForm investors={investors} onCancel={() => setRedemptionOpen(false)} onSave={raiseRedemptionTask} /></Modal>
    <Modal open={Boolean(selected)} onClose={() => setSelected(undefined)} title="Payment receipt"><div className="receipt-card">{selected && <><div className="receipt-icon"><FileText size={22} /></div><Badge tone={selected.status === 'Successful' ? 'green' : selected.status === 'Failed' ? 'red' : 'amber'}>{selected.status} · demo</Badge><h3>{inr(selected.amount)}</h3><span>Transaction amount</span><div className="receipt-details"><div><span>Investor</span><b>{investorById.get(selected.investorId)?.name ?? 'Unknown'}</b></div><div><span>Reference</span><b>{selected.id}</b></div><div><span>Date</span><b>{shortDate(selected.date)}</b></div><div><span>Method</span><b>{selected.method}</b></div></div><p>This is a synthetic receipt for demonstration. No transaction was processed.</p><Button variant="secondary" onClick={() => downloadReceipt(selected)}><ArrowDownToLine size={15} /> Download demo receipt</Button></>}</div></Modal>
  </div>
}
