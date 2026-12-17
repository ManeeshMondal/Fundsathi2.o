import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, CalendarDays, Check, CircleDollarSign,
  Clock3, Download, Plus, ShieldAlert, Sparkles, Target, TrendingUp, Users, WalletCards,
} from 'lucide-react'
import {
  Area, AreaChart, Bar, CartesianGrid, Cell, ComposedChart, Line,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { Avatar, Badge, Button, MetricCard, Panel } from '../components/ui'
import { PageHeader } from '../components/AppShell'
import { useAppStore } from '../store/useAppStore'
import { inr, numberIn, shortDate } from '../utils/format'

const chartTooltip = { borderRadius: 10, border: '1px solid #e8ebf2', fontSize: 12, boxShadow: '0 8px 26px #1c2b4414' }
const todayLabel = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()).toUpperCase()
const aumGrowth = [
  { month: 'Jan', aum: 8.6, inflow: 4.1 }, { month: 'Feb', aum: 8.85, inflow: 4.4 }, { month: 'Mar', aum: 9.05, inflow: 4.2 },
  { month: 'Apr', aum: 9.34, inflow: 4.8 }, { month: 'May', aum: 9.66, inflow: 5.2 }, { month: 'Jun', aum: 9.9, inflow: 5.1 },
  { month: 'Jul', aum: 10.22, inflow: 5.8 }, { month: 'Aug', aum: 10.6, inflow: 6.1 }, { month: 'Sep', aum: 10.9, inflow: 6.4 },
  { month: 'Oct', aum: 11.35, inflow: 6.2 }, { month: 'Nov', aum: 11.74, inflow: 6.7 }, { month: 'Dec', aum: 12.1, inflow: 7.1 },
]
const monthlyBusiness = [
  { month: 'Jan', new: 24, sip: 5.1 }, { month: 'Feb', new: 31, sip: 5.4 }, { month: 'Mar', new: 28, sip: 5.0 },
  { month: 'Apr', new: 39, sip: 5.9 }, { month: 'May', new: 34, sip: 6.2 }, { month: 'Jun', new: 46, sip: 6.0 },
  { month: 'Jul', new: 51, sip: 6.8 }, { month: 'Aug', new: 44, sip: 7.1 }, { month: 'Sep', new: 57, sip: 7.5 },
  { month: 'Oct', new: 62, sip: 7.3 }, { month: 'Nov', new: 54, sip: 7.9 }, { month: 'Dec', new: 68, sip: 8.2 },
]

export default function Dashboard() {
  const { investors, tasks, payments } = useAppStore()
  const [range, setRange] = useState('Last 12 months')
  const [chartMode, setChartMode] = useState<'aum' | 'inflow'>('aum')
  const totalAum = investors.reduce((sum, item) => sum + item.aum, 0)
  const totalSip = investors.reduce((sum, item) => sum + item.sipAmount, 0)
  const activeSipCount = investors.reduce((sum, item) => sum + item.activeSips, 0)
  const highRisk = investors.filter((item) => item.riskScore >= 72)
  const failedPayments = payments.filter((payment) => payment.status === 'Failed')
  const performanceData = aumGrowth.map((item) => ({
    ...item,
    aum: item.aum / 12.1 * (totalAum / 10000000),
    inflow: item.inflow / 7.1 * (totalSip / 10000000),
  }))
  const segments = [
    { name: 'Established', count: investors.filter((item) => item.stage === 'Established').length, color: '#315cf5' },
    { name: 'Growing', count: investors.filter((item) => item.stage === 'Growing').length, color: '#42b8a4' },
    { name: 'New', count: investors.filter((item) => item.stage === 'New').length, color: '#8b7cf6' },
    { name: 'At risk', count: investors.filter((item) => item.stage === 'At risk').length, color: '#f1a34b' },
  ]
  const recentInvestors = useMemo(() => [...investors].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt)).slice(0, 5), [investors])
  const priorityTasks = tasks.filter((task) => task.status !== 'Done').slice(0, 4)
  const filterChartData = range === 'Last 30 days' ? performanceData.slice(-2) : range === 'Last 90 days' ? performanceData.slice(-4) : performanceData

  return <div className="page-stack">
    <PageHeader eyebrow={todayLabel} title="Good morning, Arjun" subtitle="Here’s your business at a glance. Your next best action is waiting." actions={<>
      <Button variant="secondary" onClick={() => window.print()}><Download size={15} /> Export snapshot</Button>
      <Link to="/onboarding" className="button button-primary"><Plus size={16} /> Add investor</Link>
    </>} />

    <div className="metric-grid">
      <MetricCard label="Total AUM" value={inr(totalAum, true)} detail={<><span className="positive">↗ 12.8%</span> vs last year</>} trend="↑ 12.8%" icon={<WalletCards size={19} />} />
      <MetricCard label="Active investors" value={numberIn(investors.length)} detail={<><span className="positive">+24</span> this month</>} trend="↑ 6.2%" icon={<Users size={19} />} tone="teal" />
      <MetricCard label="Active SIPs" value={numberIn(activeSipCount)} detail={`${inr(totalSip, true)} monthly inflows`} trend="↑ 8.4%" icon={<TrendingUp size={19} />} tone="violet" />
      <MetricCard label="At-risk SIPs" value={numberIn(highRisk.length)} detail={`${failedPayments.length} failed payments to review`} trend="Needs focus" icon={<ShieldAlert size={19} />} tone="amber" />
    </div>

    <div className="dashboard-grid dashboard-primary">
      <Panel title="AUM & SIP performance" subtitle="Portfolio value and monthly SIP inflows" className="chart-panel" action={<div className="chart-controls"><button className={chartMode === 'aum' ? 'segmented-active' : ''} onClick={() => setChartMode('aum')}>AUM</button><button className={chartMode === 'inflow' ? 'segmented-active' : ''} onClick={() => setChartMode('inflow')}>SIP inflows</button><select value={range} onChange={(event) => setRange(event.target.value)} aria-label="Select chart range"><option>Last 12 months</option><option>Last 90 days</option><option>Last 30 days</option></select></div>}>
        <div className="chart-legend"><span><i className="legend-blue" /> {chartMode === 'aum' ? 'AUM (₹ Cr)' : 'Monthly inflows (₹ L)'}</span><small><b>₹{(totalAum / 10000000).toFixed(1)} Cr</b> current AUM <span className="positive">+12.8%</span></small></div>
        <div className="chart-wrap chart-tall">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={filterChartData} margin={{ top: 10, right: 12, bottom: 0, left: -12 }}>
              <defs><linearGradient id="aumFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#315cf5" stopOpacity={0.19} /><stop offset="95%" stopColor="#315cf5" stopOpacity={0.01} /></linearGradient></defs>
              <CartesianGrid stroke="#edf0f5" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8b94a7', fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8b94a7', fontSize: 11 }} tickFormatter={(value: number) => chartMode === 'aum' ? `₹${value.toFixed(0)}Cr` : `₹${Math.round(value * 100)}L`} />
              <Tooltip contentStyle={chartTooltip} formatter={(value: number) => [`${chartMode === 'aum' ? '₹' + value.toFixed(1) + ' Cr' : '₹' + Math.round(value * 100) + ' L'}`, chartMode === 'aum' ? 'AUM' : 'SIP inflows']} />
              <Area type="monotone" dataKey={chartMode} stroke="#315cf5" strokeWidth={2.5} fill="url(#aumFill)" activeDot={{ r: 5, strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <Panel title="Investor mix" subtitle="Your book by lifecycle stage" action={<Link className="panel-link" to="/investors">View directory <ArrowRight size={14} /></Link>}>
        <div className="segment-chart">
          <div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={segments} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={76} paddingAngle={4} stroke="none">{segments.map((segment) => <Cell key={segment.name} fill={segment.color} />)}</Pie><Tooltip contentStyle={chartTooltip} formatter={(value: number) => [numberIn(value), 'Investors']} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{numberIn(investors.length)}</strong><small>investors</small></div></div>
          <div className="segment-legend">{segments.map((segment) => <Link to={`/investors?stage=${encodeURIComponent(segment.name)}`} key={segment.name}><span><i style={{ background: segment.color }} />{segment.name}</span><strong>{numberIn(segment.count)}</strong></Link>)}</div>
        </div>
        <div className="risk-strip"><div><ShieldAlert size={15} /><span>SIP risk profile</span><Link to="/risk">See queue</Link></div><div className="risk-bars"><i style={{ width: `${Math.min(100, highRisk.length / investors.length * 100)}%` }} /><i /><i /></div><div className="risk-caption"><span><b className="text-red">{numberIn(highRisk.length)}</b> high risk</span><span>{numberIn(investors.filter((item) => item.riskScore >= 40 && item.riskScore < 72).length)} medium</span><span>{numberIn(investors.filter((item) => item.riskScore < 40).length)} low</span></div></div>
      </Panel>
    </div>

    <div className="dashboard-grid dashboard-secondary">
      <Panel title="Monthly business performance" subtitle="Investor acquisition and SIP contribution" action={<Link className="panel-link" to="/analytics">Full analytics <ArrowRight size={14} /></Link>}>
        <div className="chart-legend"><span><i className="legend-blue" /> New investors</span><span><i className="legend-teal" /> SIP inflows (₹ L)</span><span className="muted">Year to date</span></div>
        <div className="chart-wrap chart-medium"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={monthlyBusiness.map((item) => ({ ...item, sip: item.sip / 8.2 * (totalSip / 100000) }))} margin={{ top: 12, right: 0, bottom: 0, left: -18 }}><CartesianGrid stroke="#edf0f5" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8b94a7', fontSize: 10 }} /><YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fill: '#8b94a7', fontSize: 10 }} /><YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fill: '#8b94a7', fontSize: 10 }} /><Tooltip contentStyle={chartTooltip} /><Bar yAxisId="left" dataKey="new" name="New investors" fill="#dbe4ff" radius={[4, 4, 0, 0]} /><Line yAxisId="right" dataKey="sip" name="SIP inflows (₹ L)" type="monotone" stroke="#38a998" strokeWidth={2.5} dot={false} /></ComposedChart></ResponsiveContainer></div>
      </Panel>
      <Panel title="Priority actions" subtitle="A smart queue based on today's signals" action={<Link className="panel-link" to="/tasks">Open task board <ArrowRight size={14} /></Link>}>
        <div className="priority-list">
          <Link to="/risk" className="priority-row"><span className="priority-icon priority-red"><ShieldAlert size={16} /></span><span><b>Review at-risk SIPs</b><small>{numberIn(highRisk.length)} investors with a discontinuation signal</small></span><span className="priority-count">{highRisk.length}</span></Link>
          <Link to="/payments" className="priority-row"><span className="priority-icon priority-amber"><CircleDollarSign size={16} /></span><span><b>Follow up on payment failures</b><small>{numberIn(failedPayments.length)} payments may need a retry</small></span><span className="priority-count">{failedPayments.length}</span></Link>
          {priorityTasks.slice(0, 2).map((task) => <Link to="/tasks" className="priority-row" key={task.id}><span className="priority-icon priority-blue"><Check size={16} /></span><span><b>{task.title}</b><small>Due {shortDate(task.dueDate)} · {task.assignee}</small></span><span className={`priority-dot priority-${task.priority.toLowerCase()}`} /></Link>)}
          <Link to="/copilot" className="ai-insight"><Sparkles size={16} /><span><b>Next best action</b><small>Run a payment health check for your top 20 SIPs to catch recoverable inflows.</small></span><ArrowRight size={15} /></Link>
        </div>
      </Panel>
    </div>

    <div className="dashboard-grid dashboard-bottom">
      <Panel title="Recently added investors" subtitle="New relationships in your book" action={<Link className="panel-link" to="/investors">All investors <ArrowRight size={14} /></Link>}>
        <div className="compact-list">{recentInvestors.map((investor) => <Link to={`/investors?selected=${investor.id}`} key={investor.id} className="compact-row"><Avatar name={investor.name} /><span className="compact-name"><b>{investor.name}</b><small>{investor.city} · Joined {shortDate(investor.joinedAt)}</small></span><strong>{inr(investor.aum, true)}</strong><Badge tone="blue">{investor.stage}</Badge></Link>)}</div>
      </Panel>
      <Panel title="Business health" subtitle="Key operating indicators">
        <div className="health-score"><div className="health-ring"><strong>84</strong><small>/ 100</small></div><div><b>Strong momentum</b><p>Your investor engagement and SIP consistency are trending above your 90-day average.</p></div></div>
        <div className="health-metrics"><span><Target size={15} /> SIP retention <b>94.2%</b><span className="positive">+1.4%</span></span><span><Clock3 size={15} /> Follow-ups on time <b>88%</b><span className="positive">+5.0%</span></span></div>
        <Link to="/analytics" className="inline-action">Explore business insights <ArrowRight size={14} /></Link>
      </Panel>
    </div>
    <div className="demo-footnote"><CalendarDays size={13} /> Reporting period is simulated. AUM, inflows and business metrics use synthetic demonstration data.</div>
  </div>
}
