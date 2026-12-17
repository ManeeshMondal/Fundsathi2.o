import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowRight, BriefcaseBusiness, CalendarDays, CalendarPlus, Download, Mail, MapPin, Pencil, Phone, PhoneCall, Search, ShieldCheck, Trash2, UserRoundPlus } from 'lucide-react'
import { Avatar, Badge, Button, DataTable, FormField, Modal, Panel } from '../components/ui'
import { PageHeader } from '../components/AppShell'
import { useAppStore } from '../store/useAppStore'
import type { Investor } from '../types'
import { csvDownload, inr, numberIn, shortDate } from '../utils/format'
import { useToast } from '../components/Toast'

const riskTone = (score: number) => score >= 72 ? 'red' : score >= 40 ? 'amber' : 'green'

function InvestorForm({ initial, onSave, onCancel }: { initial?: Investor; onSave: (investor: Investor) => void; onCancel: () => void }) {
  const [name, setName] = useState(initial?.name ?? '')
  const [email, setEmail] = useState(initial?.email ?? '')
  const [phone, setPhone] = useState(initial?.phone ?? '')
  const [city, setCity] = useState(initial?.city ?? 'Mumbai')
  const [aum, setAum] = useState(String(initial?.aum ?? 150000))
  const [sip, setSip] = useState(String(initial?.sipAmount ?? 5000))
  const [error, setError] = useState('')
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (name.trim().length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.replace(/\D/g, '').length < 10 || Number(aum) < 0 || Number(sip) < 0) {
      setError('Enter a name, valid email, 10-digit phone number, and non-negative amounts.')
      return
    }
    const investor: Investor = initial ? {
      ...initial, name: name.trim(), email: email.trim(), phone, city, aum: Number(aum), sipAmount: Number(sip),
    } : {
      id: `INV-${Date.now().toString().slice(-8)}`, name: name.trim(), email: email.trim(), phone, city,
      occupation: 'Salaried professional', joinedAt: new Date().toISOString().slice(0, 10), aum: Number(aum),
      sipAmount: Number(sip), activeSips: Number(sip) > 0 ? 1 : 0, riskScore: 0, healthScore: 100,
      stage: 'New', lastContact: new Date().toISOString().slice(0, 10), signals: [],
      engagementHistory: [], transactions: [],
    }
    onSave(investor)
  }
  return <form className="form-stack" onSubmit={submit}>
    <div className="form-grid"><FormField label="Full name"><input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Riya Mehta" autoFocus /></FormField><FormField label="City"><select value={city} onChange={(event) => setCity(event.target.value)}>{['Mumbai', 'Bengaluru', 'Delhi', 'Pune', 'Kolkata', 'Hyderabad', 'Chennai', 'Ahmedabad', 'Jaipur', 'Kochi'].map((value) => <option key={value}>{value}</option>)}</select></FormField></div>
    <div className="form-grid"><FormField label="Email"><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.in" /></FormField><FormField label="Phone"><input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+91 98765 43210" /></FormField></div>
    <div className="form-grid"><FormField label="Portfolio AUM (₹)"><input type="number" min="0" value={aum} onChange={(event) => setAum(event.target.value)} /></FormField><FormField label="Monthly SIP (₹)"><input type="number" min="0" value={sip} onChange={(event) => setSip(event.target.value)} /></FormField></div>
    {error && <div className="form-error">{error}</div>}
    <div className="modal-actions"><Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button><Button type="submit">{initial ? 'Save changes' : 'Add investor'}</Button></div>
  </form>
}

function ProfileView({ investor, onEdit, onDelete, onClose }: { investor: Investor; onEdit: () => void; onDelete: () => void; onClose: () => void }) {
  const { tasks, addTask, communications, updateInvestor } = useAppStore()
  const { notify } = useToast()
  const linkedTasks = tasks.filter((task) => task.investorId === investor.id)
  const linkedComms = communications.filter((item) => item.investorId === investor.id)
  const engagements = investor.engagementHistory ?? []
  const daysSinceContact = Math.floor((Date.now() - new Date(investor.lastContact).getTime()) / 86400000)
  const recentFailedSip = investor.transactions.some((transaction) => transaction.type === 'SIP' && transaction.status === 'Failed' && (Date.now() - new Date(transaction.date).getTime()) / 86400000 <= 90)
  const inferredSignals = [
    ...investor.signals,
    ...(recentFailedSip && !investor.signals.some((signal) => /failed|missed|payment/i.test(signal)) ? ['Recent failed SIP transaction'] : []),
    ...(daysSinceContact > 60 && !investor.signals.some((signal) => /review|engagement|contact/i.test(signal)) ? [`No contact logged in ${daysSinceContact} days`] : []),
  ]
  const addFollowUp = () => {
    addTask({ id: `TASK-${Date.now()}`, title: 'Follow up with investor', investorId: investor.id, priority: 'Medium', dueDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10), status: 'To do', assignee: 'You', category: 'Relationship' })
    notify(`Follow-up created for ${investor.name}.`)
  }
  const recordContact = () => {
    const date = new Date().toISOString().slice(0, 10)
    updateInvestor(investor.id, { lastContact: date, engagementHistory: [{ id: `ENG-${Date.now()}`, date, type: 'Contact logged', note: 'Investor contact recorded by the distributor' }, ...engagements] })
    notify('Contact activity recorded. The engagement-based risk score was recalculated.')
  }
  return <div className="profile-content">
    <div className="profile-hero"><Avatar name={investor.name} size="lg" /><div><h3>{investor.name}</h3><span>{investor.id} · Joined {shortDate(investor.joinedAt)}</span><div className="profile-badges"><Badge tone="blue">{investor.stage}</Badge><Badge tone={riskTone(investor.riskScore)}>{investor.riskScore >= 72 ? 'High' : investor.riskScore >= 40 ? 'Medium' : 'Low'} risk · {investor.riskScore}</Badge></div></div></div>
    <div className="profile-actions"><Button size="sm" onClick={addFollowUp}><CalendarPlus size={14} /> Create follow-up</Button><Button size="sm" variant="secondary" onClick={recordContact}><PhoneCall size={14} /> Log contact</Button><Button size="sm" variant="secondary" onClick={onEdit}><Pencil size={14} /> Edit</Button><Button size="sm" variant="ghost" onClick={onDelete} aria-label="Delete investor" title="Delete investor"><Trash2 size={14} /></Button></div>
    <div className="profile-metric-row"><div><span>Portfolio AUM</span><strong>{inr(investor.aum)}</strong></div><div><span>Monthly SIP</span><strong>{inr(investor.sipAmount)}</strong></div><div><span>Active SIPs</span><strong>{investor.activeSips}</strong></div><div><span>Health score</span><strong>{investor.healthScore}<small>/100</small></strong></div></div>
    <div className="profile-two-col"><Panel title="Personal information"><div className="detail-list"><span><Mail size={15} />{investor.email}</span><span><Phone size={15} />{investor.phone}</span><span><MapPin size={15} />{investor.city}</span><span><BriefcaseBusiness size={15} />{investor.occupation}</span><span><CalendarDays size={15} />Last contact · {shortDate(investor.lastContact)}</span></div></Panel>
      <Panel title="Risk signals"><div className="signal-list">{inferredSignals.length ? inferredSignals.map((signal) => <div key={signal}><ShieldCheck size={15} />{signal}</div>) : <div className="signal-positive"><ShieldCheck size={15} />No active risk signals</div>}</div><div className="risk-meter"><span>Discontinuation likelihood</span><b>{investor.riskScore}%</b><div><i style={{ width: `${investor.riskScore}%` }} /></div><small>Transparent demo score based on payment history, engagement and mandate signals.</small></div></Panel>
    </div>
    <Panel title="Recent transactions" subtitle="Synthetic transaction activity">
      <DataTable headers={['Date', 'Type', 'Scheme', 'Amount', 'Status']} empty={!investor.transactions.length}>{investor.transactions.map((transaction) => <tr key={transaction.id}><td>{shortDate(transaction.date)}</td><td>{transaction.type}</td><td>{transaction.scheme}</td><td className={transaction.amount < 0 ? 'text-red' : ''}>{inr(transaction.amount)}</td><td><Badge tone={transaction.status === 'Successful' ? 'green' : transaction.status === 'Failed' ? 'red' : 'amber'}>{transaction.status}</Badge></td></tr>)}</DataTable>
    </Panel>
    <div className="profile-two-col"><Panel title={`Engagement history (${engagements.length})`}>{engagements.length ? engagements.slice(0, 4).map((item) => <div className="tiny-activity" key={item.id}><span className="activity-bullet" /><span>{item.type}<small>{shortDate(item.date)} · {item.note}</small></span></div>) : <p className="subtle-copy">No engagement history recorded.</p>}</Panel><Panel title={`Communication history (${linkedComms.length})`}>{linkedComms.length ? linkedComms.slice(0, 4).map((item) => <div className="tiny-activity" key={item.id}><span className="activity-bullet activity-teal" /><span>{item.channel} message · {item.language}<small>{shortDate(item.sentAt)} · {item.status}</small></span></div>) : <p className="subtle-copy">No messages recorded yet.</p>}</Panel></div>
    <Panel title={`Follow-ups (${linkedTasks.length})`}>{linkedTasks.length ? linkedTasks.slice(0, 4).map((task) => <div className="tiny-activity" key={task.id}><span className="activity-bullet" /><span>{task.title}<small>{task.status} · Due {shortDate(task.dueDate)} · {task.assignee}</small></span></div>) : <p className="subtle-copy">No linked follow-ups yet.</p>}</Panel>
    <div className="modal-actions"><Button variant="secondary" onClick={onClose}>Close profile</Button></div>
  </div>
}

export default function Investors() {
  const { investors, addInvestor, updateInvestor, deleteInvestor } = useAppStore()
  const { notify } = useToast()
  const [params, setParams] = useSearchParams()
  const selectedId = params.get('selected')
  const selected = investors.find((investor) => investor.id === selectedId)
  const [search, setSearch] = useState('')
  const [riskFilter, setRiskFilter] = useState('All risk levels')
  const [stageFilter, setStageFilter] = useState(params.get('stage') || 'All lifecycle stages')
  const [aumBandFilter, setAumBandFilter] = useState(params.get('aumBand') || 'All AUM bands')
  const [cityFilter, setCityFilter] = useState('All cities')
  const [sort, setSort] = useState('AUM: high to low')
  const [page, setPage] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Investor | undefined>()
  const [profileEditing, setProfileEditing] = useState(false)
  const cities = useMemo(() => [...new Set(investors.map((investor) => investor.city))].sort(), [investors])
  const filtered = useMemo(() => {
    const query = search.toLowerCase().trim()
    const list = investors.filter((investor) => {
      const matchesQuery = !query || `${investor.name} ${investor.email} ${investor.phone} ${investor.city} ${investor.id}`.toLowerCase().includes(query)
      const matchesRisk = riskFilter === 'All risk levels' || (riskFilter === 'High risk' && investor.riskScore >= 72) || (riskFilter === 'Medium risk' && investor.riskScore >= 40 && investor.riskScore < 72) || (riskFilter === 'Low risk' && investor.riskScore < 40)
      const matchesAum = aumBandFilter === 'All AUM bands' || (aumBandFilter === 'Under ₹2L' && investor.aum < 200000) || (aumBandFilter === '₹2L–₹10L' && investor.aum >= 200000 && investor.aum < 1000000) || (aumBandFilter === '₹10L–₹25L' && investor.aum >= 1000000 && investor.aum < 2500000) || (aumBandFilter === 'Above ₹25L' && investor.aum >= 2500000)
      return matchesQuery && matchesRisk && matchesAum && (stageFilter === 'All lifecycle stages' || investor.stage === stageFilter) && (cityFilter === 'All cities' || investor.city === cityFilter)
    })
    return list.sort((a, b) => sort === 'AUM: low to high' ? a.aum - b.aum : sort === 'Name: A to Z' ? a.name.localeCompare(b.name) : sort === 'Risk: high to low' ? b.riskScore - a.riskScore : b.aum - a.aum)
  }, [investors, search, riskFilter, stageFilter, aumBandFilter, cityFilter, sort])
  const visible = filtered.slice(page * 20, page * 20 + 20)
  const closeProfile = () => { setParams((current) => { const next = new URLSearchParams(current); next.delete('selected'); return next }) }
  const exportCsv = () => {
    const rows: (string | number)[][] = [['Name', 'Investor ID', 'Email', 'Phone', 'City', 'AUM (INR)', 'Monthly SIP (INR)', 'Risk score', 'Stage'], ...filtered.map((item) => [item.name, item.id, item.email, item.phone, item.city, item.aum, item.sipAmount, item.riskScore, item.stage])]
    csvDownload('fundsaathi-investors.csv', rows)
    notify(`Exported ${filtered.length} investor records.`)
  }
  return <div className="page-stack">
    <PageHeader eyebrow="CUSTOMER RELATIONSHIPS" title="Investor CRM" subtitle="A complete view of every relationship in your book." actions={<><Button variant="secondary" onClick={exportCsv}><Download size={15} /> Export CSV</Button><Button onClick={() => { setEditing(undefined); setFormOpen(true) }}><UserRoundPlus size={15} /> Add investor</Button></>} />
    <div className="metric-grid metric-grid-compact"><div className="mini-metric"><span>Total investors</span><strong>{numberIn(investors.length)}</strong><small>Across {cities.length} cities</small></div><div className="mini-metric"><span>Portfolio AUM</span><strong>{inr(investors.reduce((sum, item) => sum + item.aum, 0), true)}</strong><small>Across all investors</small></div><div className="mini-metric"><span>At-risk relationships</span><strong className="text-red">{numberIn(investors.filter((item) => item.riskScore >= 72).length)}</strong><small>Prioritised by risk score</small></div><div className="mini-metric"><span>Average health score</span><strong>{Math.round(investors.reduce((sum, item) => sum + item.healthScore, 0) / Math.max(investors.length, 1))}<small>/100</small></strong><small>Based on engagement signals</small></div></div>
    <Panel className="table-panel">
      <div className="table-toolbar"><div className="table-search"><Search size={16} /><input placeholder="Search name, phone, email or ID..." value={search} onChange={(event) => { setSearch(event.target.value); setPage(0) }} /><kbd>/</kbd></div><div className="filter-row">
        <select value={riskFilter} onChange={(event) => { setRiskFilter(event.target.value); setPage(0) }}><option>All risk levels</option><option>High risk</option><option>Medium risk</option><option>Low risk</option></select>
        <select value={stageFilter} onChange={(event) => { setStageFilter(event.target.value); setPage(0) }}><option>All lifecycle stages</option>{['New', 'Growing', 'Established', 'At risk'].map((value) => <option key={value}>{value}</option>)}</select>
        <select value={aumBandFilter} onChange={(event) => { setAumBandFilter(event.target.value); setPage(0) }}><option>All AUM bands</option>{['Under ₹2L', '₹2L–₹10L', '₹10L–₹25L', 'Above ₹25L'].map((value) => <option key={value}>{value}</option>)}</select>
        <select value={cityFilter} onChange={(event) => { setCityFilter(event.target.value); setPage(0) }}><option>All cities</option>{cities.map((city) => <option key={city}>{city}</option>)}</select>
        <select value={sort} onChange={(event) => setSort(event.target.value)}><option>AUM: high to low</option><option>AUM: low to high</option><option>Name: A to Z</option><option>Risk: high to low</option></select>
      </div></div>
      <div className="table-caption"><span><b>{numberIn(filtered.length)}</b> investors found</span><span>Showing {filtered.length ? page * 20 + 1 : 0}–{Math.min((page + 1) * 20, filtered.length)} of {numberIn(filtered.length)}</span></div>
      <DataTable headers={['Investor', 'AUM', 'Monthly SIP', 'Lifecycle', 'Risk score', 'Last contact', '']}>
        {visible.map((investor) => <tr key={investor.id}>
          <td><button className="table-investor-button" onClick={() => setParams((current) => { const next = new URLSearchParams(current); next.set('selected', investor.id); return next })}><Avatar name={investor.name} /><span><b>{investor.name}</b><small>{investor.city} · {investor.id}</small></span></button></td>
          <td><b>{inr(investor.aum)}</b></td><td>{inr(investor.sipAmount)}<small className="cell-sub">{investor.activeSips} active SIP{investor.activeSips === 1 ? '' : 's'}</small></td>
          <td><Badge tone={investor.stage === 'At risk' ? 'red' : investor.stage === 'Established' ? 'blue' : investor.stage === 'Growing' ? 'green' : 'purple'}>{investor.stage}</Badge></td>
          <td><span className="score-cell"><i className={`score-dot score-${riskTone(investor.riskScore)}`} />{investor.riskScore}<small>/100</small></span></td><td>{shortDate(investor.lastContact)}</td>
          <td><button className="table-arrow" aria-label={`View ${investor.name}`} onClick={() => setParams((current) => { const next = new URLSearchParams(current); next.set('selected', investor.id); return next })}><ArrowRight size={16} /></button></td>
        </tr>)}
      </DataTable>
      <div className="pagination"><span>Page {page + 1} of {Math.max(1, Math.ceil(filtered.length / 20))}</span><div><Button size="sm" variant="secondary" disabled={page === 0} onClick={() => setPage((value) => Math.max(0, value - 1))}>Previous</Button><Button size="sm" variant="secondary" disabled={(page + 1) * 20 >= filtered.length} onClick={() => setPage((value) => value + 1)}>Next <ArrowRight size={13} /></Button></div></div>
    </Panel>
    <div className="demo-footnote"><ShieldCheck size={13} /> Investor records are synthetic. Portfolio values and risk signals are for workflow demonstration only.</div>
    <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit investor' : 'Add investor'}><InvestorForm initial={editing} onCancel={() => setFormOpen(false)} onSave={(investor) => { if (editing) updateInvestor(investor.id, investor); else addInvestor(investor); setFormOpen(false); notify(editing ? 'Investor profile updated.' : 'Investor added to your directory.') }} /></Modal>
    <Modal open={Boolean(selected)} onClose={closeProfile} title="Investor 360°" wide>{selected && (profileEditing ? <InvestorForm initial={selected} onCancel={() => setProfileEditing(false)} onSave={(investor) => { updateInvestor(investor.id, investor); setProfileEditing(false); notify('Investor profile updated.') }} /> : <ProfileView investor={selected} onEdit={() => { setEditing(selected); setProfileEditing(true) }} onDelete={() => { if (window.confirm(`Delete ${selected.name} and related demo records?`)) { deleteInvestor(selected.id); closeProfile(); notify('Investor and linked demo activity removed.') } }} onClose={closeProfile} />)}</Modal>
  </div>
}
