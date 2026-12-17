import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarPlus, PhoneCall, RefreshCw, ShieldAlert, Sparkles } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Button, DataTable, Panel } from '../components/ui'
import { PageHeader, InvestorLink } from '../components/AppShell'
import { useToast } from '../components/Toast'
import { useAppStore } from '../store/useAppStore'
import { inr, numberIn } from '../utils/format'

export default function RiskPage() {
  const { investors, tasks, addTask } = useAppStore()
  const { notify } = useToast()
  const [filter, setFilter] = useState('High risk')
  const [sort, setSort] = useState('Score: high to low')
  const [search, setSearch] = useState('')
  const atRisk = useMemo(() => investors.filter((investor) => investor.riskScore >= 40).sort((a, b) => sort === 'AUM: high to low' ? b.aum - a.aum : b.riskScore - a.riskScore), [investors, sort])
  const filtered = atRisk.filter((investor) => (filter === 'All signals' || filter === 'High risk' && investor.riskScore >= 72 || filter === 'Medium risk' && investor.riskScore >= 40 && investor.riskScore < 72) && `${investor.name} ${investor.city} ${investor.id}`.toLowerCase().includes(search.toLowerCase()))
  const high = investors.filter((item) => item.riskScore >= 72)
  const medium = investors.filter((item) => item.riskScore >= 40 && item.riskScore < 72)
  const low = investors.filter((item) => item.riskScore < 40)
  const distribution = [{ name: 'Low', count: low.length, fill: '#3eb8a1' }, { name: 'Medium', count: medium.length, fill: '#efa63e' }, { name: 'High', count: high.length, fill: '#ec6671' }]
  const recommendation = (signals: string[]) => signals.some((signal) => /payment|missed/i.test(signal)) ? 'Offer help with a failed payment' : signals.some((signal) => /mandate/i.test(signal)) ? 'Renew mandate before expiry' : signals.some((signal) => /redemption/i.test(signal)) ? 'Schedule a portfolio check-in' : 'Reconnect and review SIP goals'
  const addFollowUp = (investorId: string, title: string) => {
    if (tasks.some((task) => task.investorId === investorId && task.status !== 'Done' && task.title === title)) {
      notify('An open task for this action already exists.', 'info')
      return
    }
    addTask({ id: `TASK-${Date.now()}-${investorId}`, title, investorId, priority: 'High', dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10), status: 'To do', assignee: 'You', category: 'Retention' })
    notify('Priority follow-up added to your task board.')
  }
  const createSuggestedTasks = () => {
    const candidates = high.slice(0, 12).filter((investor) => !tasks.some((task) => task.investorId === investor.id && task.status !== 'Done' && task.category === 'Retention'))
    candidates.forEach((investor) => addTask({ id: `TASK-${Date.now()}-${investor.id}`, title: recommendation(investor.signals), investorId: investor.id, priority: 'High', dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10), status: 'To do', assignee: 'You', category: 'Retention' }))
    notify(candidates.length ? `${candidates.length} suggested follow-ups created.` : 'No new suggested follow-ups to add.', candidates.length ? 'success' : 'info')
  }
  return <div className="page-stack">
    <PageHeader eyebrow="RETENTION INTELLIGENCE · SIMULATED SCORING" title="SIP risk intelligence" subtitle="Spot early warning signals and make thoughtful, timely investor follow-ups." actions={<Button variant="secondary" onClick={createSuggestedTasks}><Sparkles size={15} /> Create suggested tasks</Button>} />
    <div className="metric-grid metric-grid-compact"><div className="mini-metric"><span>Investors monitored</span><strong>{numberIn(investors.length)}</strong><small>Scores recalculated from demo signals</small></div><div className="mini-metric mini-metric-red"><span>High discontinuation risk</span><strong>{numberIn(high.length)}</strong><small>{(high.length / investors.length * 100).toFixed(1)}% of investor book</small></div><div className="mini-metric mini-metric-amber"><span>Payment risk signals</span><strong>{numberIn(investors.filter((item) => item.signals.some((signal) => /payment|missed/i.test(signal))).length)}</strong><small>Review transaction history</small></div><div className="mini-metric"><span>Open retention actions</span><strong>{numberIn(tasks.filter((task) => task.category === 'Retention' && task.status !== 'Done').length)}</strong><small>Tracked in your task board</small></div></div>
    <div className="dashboard-grid risk-analytics">
      <Panel title="Risk distribution" subtitle="Investor count by demo risk band"><div className="chart-wrap chart-short"><ResponsiveContainer width="100%" height="100%"><BarChart data={distribution} margin={{ left: -20, right: 12, top: 10, bottom: 0 }}><CartesianGrid stroke="#edf0f5" vertical={false} /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#727b8d', fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#8b94a7', fontSize: 10 }} /><Tooltip formatter={(value: number) => [numberIn(value), 'Investors']} /><Bar dataKey="count" radius={[5, 5, 0, 0]}>{distribution.map((item) => <Cell key={item.name} fill={item.fill} />)}</Bar></BarChart></ResponsiveContainer></div><div className="risk-score-explainer"><b>How the transparent demo score works</b><span>0–39 low · 40–71 medium · 72–100 high</span><small>Failed/missed payment +32; mandate/expiry +28; redemption +22; review/engagement gap +16; unchanged SIP +8. Contact gap adds +7 after 60 days or +15 after 120 days; recent failed SIP adds +12 if not already represented. Score is capped at 100.</small></div></Panel>
      <Panel title="Signal insights" subtitle="Common patterns across your book"><div className="signal-summary"><div className="signal-summary-row"><span className="summary-icon summary-rose"><RefreshCw size={15} /></span><span><b>Payment disruption</b><small>Failed or missed instalments</small></span><strong>{investors.filter((item) => item.signals.some((signal) => /payment|missed/i.test(signal))).length}</strong></div><div className="signal-summary-row"><span className="summary-icon summary-amber"><ShieldAlert size={15} /></span><span><b>Mandate renewal</b><small>Expiry detected in the next 30 days</small></span><strong>{investors.filter((item) => item.signals.some((signal) => /mandate/i.test(signal))).length}</strong></div><div className="signal-summary-row"><span className="summary-icon summary-blue"><PhoneCall size={15} /></span><span><b>Engagement opportunity</b><small>Portfolio review overdue</small></span><strong>{investors.filter((item) => item.signals.some((signal) => /review|engagement|contact/i.test(signal))).length}</strong></div><div className="risk-note"><Sparkles size={15} /><span>Start with a supportive check-in, not a product pitch. Context and suitability should always be confirmed with the investor.</span></div></div></Panel>
    </div>
    <Panel title="Priority intervention queue" subtitle="Sorted by discontinuation risk; use signals as prompts for human review." className="table-panel">
      <div className="table-toolbar"><div className="table-search"><input placeholder="Search at-risk investors..." value={search} onChange={(event) => setSearch(event.target.value)} /></div><div className="filter-row"><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>High risk</option><option>Medium risk</option><option>All signals</option></select><select value={sort} onChange={(event) => setSort(event.target.value)}><option>Score: high to low</option><option>AUM: high to low</option></select></div></div>
      <DataTable headers={['Investor', 'Risk score', 'AUM / SIP', 'Why flagged', 'Suggested next step', '']}>
        {filtered.slice(0, 40).map((investor) => <tr key={investor.id}><td><InvestorLink investor={investor} /></td><td><span className="risk-score"><strong className={investor.riskScore >= 72 ? 'text-red' : 'text-amber'}>{investor.riskScore}</strong><small>/100</small><span className="risk-track"><i className={investor.riskScore >= 72 ? 'track-red' : 'track-amber'} style={{ width: `${investor.riskScore}%` }} /></span></span></td><td><b>{inr(investor.aum, true)}</b><small className="cell-sub">{inr(investor.sipAmount)} / month</small></td><td><div className="signal-cell">{investor.signals.length ? investor.signals.slice(0, 2).map((signal) => <span key={signal}><i />{signal}</span>) : <span>Engagement check recommended</span>}</div></td><td><span className="recommendation-text"><Sparkles size={13} />{recommendation(investor.signals)}</span></td><td><div className="row-actions"><button title="Create follow-up" onClick={() => addFollowUp(investor.id, recommendation(investor.signals))}><CalendarPlus size={15} /></button><Link title="Open investor profile" to={`/investors?selected=${investor.id}`}><ArrowRight size={15} /></Link></div></td></tr>)}
      </DataTable>
      {!filtered.length && <div className="no-results">No investors match these filters.</div>}
      {filtered.length > 40 && <div className="table-caption"><span>Showing highest priority 40 of {numberIn(filtered.length)} matching investors.</span><Link to="/investors">Open full directory <ArrowRight size={13} /></Link></div>}
    </Panel>
    <div className="demo-footnote"><ShieldAlert size={13} /> This transparent demo score is educational workflow support only. It is not financial advice, an assurance of discontinuation, or a recommendation.</div>
  </div>
}
