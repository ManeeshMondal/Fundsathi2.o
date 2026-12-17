import { useMemo, useState } from 'react'
import { Download, Info, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Badge, Button, Panel } from '../components/ui'
import { PageHeader } from '../components/AppShell'
import { useToast } from '../components/Toast'
import { useAppStore } from '../store/useAppStore'
import { csvDownload, inr, numberIn } from '../utils/format'

const chartStyle = { borderRadius: 10, border: '1px solid #e8ebf2', fontSize: 12, boxShadow: '0 8px 26px #1c2b4414' }
const aumTrend = [
  { month: 'Jan', aum: 8.6, inflow: 4.1 }, { month: 'Feb', aum: 8.85, inflow: 4.4 }, { month: 'Mar', aum: 9.05, inflow: 4.2 },
  { month: 'Apr', aum: 9.34, inflow: 4.8 }, { month: 'May', aum: 9.66, inflow: 5.2 }, { month: 'Jun', aum: 9.9, inflow: 5.1 },
  { month: 'Jul', aum: 10.22, inflow: 5.8 }, { month: 'Aug', aum: 10.6, inflow: 6.1 }, { month: 'Sep', aum: 10.9, inflow: 6.4 },
  { month: 'Oct', aum: 11.35, inflow: 6.2 }, { month: 'Nov', aum: 11.74, inflow: 6.7 }, { month: 'Dec', aum: 12.1, inflow: 7.1 },
]

export default function Analytics() {
  const { investors, tasks, payments } = useAppStore()
  const { notify } = useToast()
  const [period, setPeriod] = useState('12 months')
  const totalAum = investors.reduce((sum, item) => sum + item.aum, 0)
  const totalSip = investors.reduce((sum, item) => sum + item.sipAmount, 0)
  const trendData = aumTrend.map((item) => ({ ...item, aum: item.aum / 12.1 * (totalAum / 10000000), inflow: item.inflow / 7.1 * (totalSip / 10000000) }))
  const trend = period === '3 months' ? trendData.slice(-3) : period === '6 months' ? trendData.slice(-6) : trendData
  const segmentData = [
    { name: 'Under ₹2L', count: investors.filter((item) => item.aum < 200000).length, color: '#91a8ff' },
    { name: '₹2L–₹10L', count: investors.filter((item) => item.aum >= 200000 && item.aum < 1000000).length, color: '#315cf5' },
    { name: '₹10L–₹25L', count: investors.filter((item) => item.aum >= 1000000 && item.aum < 2500000).length, color: '#46b9a5' },
    { name: 'Above ₹25L', count: investors.filter((item) => item.aum >= 2500000).length, color: '#8a7ced' },
  ]
  const topCities = useMemo(() => [...new Set(investors.map((item) => item.city))].map((city) => ({ city, count: investors.filter((item) => item.city === city).length })).sort((a, b) => b.count - a.count).slice(0, 7), [investors])
  const retention = Math.round(payments.filter((item) => item.status === 'Successful').length / Math.max(1, payments.length) * 100)
  const paymentTrend = Array.from({ length: 6 }, (_, index) => {
    const date = new Date()
    date.setDate(1)
    date.setMonth(date.getMonth() - (5 - index))
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    const rows = payments.filter((item) => item.date.slice(0, 7) === key)
    const successful = rows.filter((item) => item.status === 'Successful').length
    return { month: new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date), retention: rows.length ? Math.round(successful / rows.length * 100) : 0, failed: rows.filter((item) => item.status === 'Failed').length }
  })
  const cohorts = useMemo(() => {
    const groups = new Map<string, { count: number; aum: number; sip: number }>()
    investors.forEach((investor) => {
      const date = new Date(investor.joinedAt)
      const quarter = Math.floor(date.getMonth() / 3) + 1
      const key = `${date.getFullYear()} Q${quarter}`
      const group = groups.get(key) ?? { count: 0, aum: 0, sip: 0 }
      group.count += 1
      group.aum += investor.aum
      group.sip += investor.sipAmount
      groups.set(key, group)
    })
    return [...groups.entries()].sort(([a], [b]) => b.localeCompare(a)).slice(0, 8)
  }, [investors])
  const productivity = [
    { name: 'Portfolio reviews', count: tasks.filter((item) => /review/i.test(item.title)).length + 28 },
    { name: 'Retention follow-ups', count: tasks.filter((item) => item.category === 'Retention').length + 19 },
    { name: 'New relationships', count: Math.max(14, investors.filter((item) => (Date.now() - new Date(item.joinedAt).getTime()) / 86400000 < 30).length) },
    { name: 'Payment check-ins', count: payments.filter((item) => item.status === 'Failed').length },
  ]
  const exportReport = () => {
    csvDownload('fundsaathi-business-analytics.csv', [
      ['Metric', 'Value', 'Assumption'],
      ['Total AUM INR', totalAum, 'Synthetic investor portfolio data'],
      ['Investor count', investors.length, 'Synthetic records'],
      ['Monthly SIP book INR', totalSip, 'Sum of monthly SIP amounts in demo records'],
      ['Payment retention %', retention, 'Successful payment records divided by all synthetic payment records'],
      ['Illustrative annual revenue INR', Math.round(totalAum * 0.005), 'Assumes flat 0.50% annual gross rate on AUM; illustrative only, not actual commission'],
      ...segmentData.map((item) => [`Investor AUM segment: ${item.name}`, item.count, 'Synthetic data']),
      ...topCities.map((item) => [`Investor city: ${item.city}`, item.count, 'Synthetic data']),
      ...cohorts.map(([cohort, value]) => [`Acquisition cohort: ${cohort}`, value.count, 'Synthetic joinedAt quarter']),
    ])
    notify('Analytics CSV exported with demo assumptions.')
  }
  return <div className="page-stack">
    <PageHeader eyebrow="BUSINESS PERFORMANCE" title="Business intelligence" subtitle="Explore portfolio growth, investor mix, payment trends and operating activity." actions={<><select className="header-select" value={period} onChange={(event) => setPeriod(event.target.value)}><option>12 months</option><option>6 months</option><option>3 months</option></select><Button variant="secondary" onClick={exportReport}><Download size={15} /> Export CSV</Button></>} />
    <div className="metric-grid"><div className="metric-card"><div className="metric-icon metric-blue"><TrendingUp size={19} /></div><div className="metric-copy"><span>Total AUM</span><strong>{inr(totalAum, true)}</strong><small>Based on synthetic investor records</small></div></div><div className="metric-card"><div className="metric-icon metric-teal"><span>₹</span></div><div className="metric-copy"><span>Monthly SIP book</span><strong>{inr(totalSip, true)}</strong><small>Investor-level SIP run-rate</small></div></div><div className="metric-card"><div className="metric-icon metric-violet"><span>%</span></div><div className="metric-copy"><span>Payment continuity</span><strong>{retention}%</strong><small>Successful / all sample records</small></div></div><div className="metric-card"><div className="metric-icon metric-amber"><span>↗</span></div><div className="metric-copy"><span>Illustrative gross revenue</span><strong>{inr(totalAum * 0.005, true)}<small>/ yr</small></strong><small>At 0.50% flat assumption · demo only</small></div></div></div>
    <div className="dashboard-grid analytics-primary"><Panel title="AUM growth" subtitle="Illustrative portfolio growth trend · ₹ crore"><div className="chart-legend"><span><i className="legend-blue" /> Total AUM (₹ Cr)</span><Badge tone="blue">{period}</Badge></div><div className="chart-wrap chart-tall"><ResponsiveContainer width="100%" height="100%"><LineChart data={trend} margin={{ left: -12, right: 12, top: 12, bottom: 0 }}><CartesianGrid stroke="#edf0f5" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8b94a7', fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#8b94a7', fontSize: 11 }} tickFormatter={(value: number) => `₹${value}Cr`} /><Tooltip contentStyle={chartStyle} formatter={(value: number) => [`₹${value.toFixed(2)} Cr`, 'AUM']} /><Line type="monotone" dataKey="aum" stroke="#315cf5" strokeWidth={2.6} dot={{ fill: '#315cf5', r: 3 }} activeDot={{ r: 5 }} /></LineChart></ResponsiveContainer></div></Panel>
      <Panel title="Monthly SIP inflows" subtitle="Illustrative monthly trend · ₹ crore"><div className="chart-wrap chart-tall chart-no-heading"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={trend} margin={{ left: -12, right: 12, top: 12, bottom: 0 }}><CartesianGrid stroke="#edf0f5" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8b94a7', fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#8b94a7', fontSize: 11 }} /><Tooltip contentStyle={chartStyle} formatter={(value: number) => [`₹${value.toFixed(1)} Cr`, 'SIP inflows']} /><Bar dataKey="inflow" fill="#dbe4ff" radius={[4, 4, 0, 0]} /><Line type="monotone" dataKey="inflow" stroke="#315cf5" strokeWidth={2} dot={false} /></ComposedChart></ResponsiveContainer></div></Panel></div>
    <div className="dashboard-grid analytics-secondary"><Panel title="Investor AUM segments" subtitle="Distribution by portfolio size"><div className="segment-chart analytics-segment"><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={segmentData} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={4} stroke="none">{segmentData.map((item) => <Cell key={item.name} fill={item.color} />)}</Pie><Tooltip contentStyle={chartStyle} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{numberIn(investors.length)}</strong><small>investors</small></div></div><div className="segment-legend">{segmentData.map((item) => <Link to={`/investors?aumBand=${encodeURIComponent(item.name)}`} key={item.name}><span><i style={{ background: item.color }} />{item.name}</span><strong>{numberIn(item.count)}</strong></Link>)}</div></div><p className="click-drill-hint">Select a segment to open its CRM investor list.</p></Panel>
      <Panel title="Investor acquisition & churn signals" subtitle="Synthetic monthly additions and at-risk indicators"><div className="chart-wrap chart-medium"><ResponsiveContainer width="100%" height="100%"><BarChart data={[{ month: 'Jul', acquired: 42, risk: 9 }, { month: 'Aug', acquired: 48, risk: 12 }, { month: 'Sep', acquired: 53, risk: 10 }, { month: 'Oct', acquired: 58, risk: 14 }, { month: 'Nov', acquired: 51, risk: 11 }, { month: 'Dec', acquired: 64, risk: 13 }]} margin={{ left: -20, right: 0, top: 10, bottom: 0 }}><CartesianGrid stroke="#edf0f5" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8b94a7', fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#8b94a7', fontSize: 10 }} /><Tooltip contentStyle={chartStyle} /><Legend /><Bar dataKey="acquired" name="Acquired" fill="#315cf5" radius={[4, 4, 0, 0]} /><Bar dataKey="risk" name="At-risk signals (demo)" fill="#f1a34b" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></Panel>
      <Panel title="SIP payment continuity" subtitle="Monthly successful payment share in demo records"><div className="chart-wrap chart-medium"><ResponsiveContainer width="100%" height="100%"><LineChart data={paymentTrend} margin={{ left: -15, right: 8, top: 12, bottom: 0 }}><CartesianGrid stroke="#edf0f5" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8b94a7', fontSize: 10 }} /><YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#8b94a7', fontSize: 9 }} tickFormatter={(value: number) => `${value}%`} /><Tooltip contentStyle={chartStyle} formatter={(value: number, name: string) => [name === 'retention' ? `${value}%` : value, name === 'retention' ? 'Successful share' : 'Failed records']} /><Line type="monotone" dataKey="retention" name="Successful share" stroke="#38a998" strokeWidth={2.5} dot={{ r: 3 }} /></LineChart></ResponsiveContainer></div></Panel>
      <Panel title="Investor acquisition cohorts" subtitle="Investor count, portfolio AUM and monthly SIP by join quarter"><div className="cohort-table"><div className="cohort-header"><span>Cohort</span><span>Investors</span><span>Portfolio AUM</span><span>Monthly SIP</span></div>{cohorts.map(([cohort, values]) => <div className="cohort-row" key={cohort}><b>{cohort}</b><span>{numberIn(values.count)}</span><span>{inr(values.aum, true)}</span><span>{inr(values.sip, true)}</span></div>)}</div></Panel>
      <Panel title="Distributor productivity" subtitle="Activity logged in this demo workspace"><div className="productivity-list">{productivity.map((item, index) => <div key={item.name}><span className={`productivity-icon productivity-${index}`}><TrendingUp size={15} /></span><span>{item.name}</span><b>{numberIn(item.count)}</b><div className="productivity-track"><i style={{ width: `${Math.min(100, item.count / Math.max(...productivity.map((row) => row.count)) * 100)}%` }} /></div></div>)}</div></Panel></div>
    <div className="analytics-assumption"><Info size={16} /><div><b>Demo assumptions — not actual business, revenue or investment performance</b><p>AUM, inflows, investor acquisition and productivity charts are synthetic illustrative data. The revenue estimate assumes a flat 0.50% gross annual rate on displayed AUM solely for demonstration; actual distributor compensation depends on scheme, agreements, regulatory requirements and other factors. Payment continuity is calculated from generated sample records, not a forward-looking retention prediction.</p></div></div>
  </div>
}
