import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, FileCheck2, Landmark, UserRound } from 'lucide-react'
import { Badge, Button, FormField, Panel } from '../components/ui'
import { PageHeader } from '../components/AppShell'
import { useToast } from '../components/Toast'
import { useAppStore } from '../store/useAppStore'
import type { Investor } from '../types'

const steps = ['Personal details', 'Investment preferences', 'KYC & mandate', 'Review']
const schemes = ['Parag Parikh Flexi Cap Fund', 'HDFC Balanced Advantage Fund', 'SBI Bluechip Fund', 'UTI Nifty 50 Index Fund', 'Nippon India Growth Fund']

export default function Onboarding() {
  const { onboarding, addOnboarding, addInvestor } = useAppStore()
  const { notify } = useToast()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('Mumbai')
  const [scheme, setScheme] = useState(schemes[0])
  const [sip, setSip] = useState('5000')
  const [date, setDate] = useState('5')
  const [kyc, setKyc] = useState(false)
  const [mandate, setMandate] = useState(false)
  const [error, setError] = useState('')
  const validateStep = () => {
    if (step === 0 && (name.trim().length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.replace(/\D/g, '').length < 10)) { setError('Enter the customer’s full name, a valid email and a 10-digit phone number.'); return false }
    if (step === 1 && (!Number(sip) || Number(sip) < 500 || !Number(date) || Number(date) > 28)) { setError('Enter a SIP amount of at least ₹500 and a date between 1 and 28.'); return false }
    setError('')
    return true
  }
  const next = () => { if (validateStep()) setStep((value) => Math.min(steps.length - 1, value + 1)) }
  const save = () => {
    if (!validateStep()) return
    const status = !kyc ? 'KYC pending' : !mandate ? 'Mandate pending' : 'Complete'
    const record = { id: `ONB-${Date.now()}`, name: name.trim(), phone, email: email.trim(), scheme, sipAmount: Number(sip), status, createdAt: new Date().toISOString().slice(0, 10) } as const
    addOnboarding(record)
    const investor: Investor = {
      id: `INV-${Date.now().toString().slice(-8)}`, name: name.trim(), email: email.trim(), phone, city, occupation: 'Salaried professional',
      joinedAt: record.createdAt, aum: 0, sipAmount: Number(sip), activeSips: 1, riskScore: 0, healthScore: 100, stage: 'New',
      lastContact: record.createdAt, signals: [], engagementHistory: [{ id: `ENG-${Date.now()}`, date: record.createdAt, type: 'Onboarding', note: 'Investor profile created from digital onboarding demo' }], transactions: [],
    }
    addInvestor(investor)
    setStep(0); setName(''); setEmail(''); setPhone(''); setSip('5000'); setKyc(false); setMandate(false)
    notify(`Onboarding saved. Demo status: ${status}.`)
  }
  return <div className="page-stack">
    <PageHeader eyebrow="NEW INVESTOR WORKFLOW" title="Digital onboarding" subtitle="A guided, validated workflow for recording a new investor relationship." actions={<Badge tone="amber">KYC & mandate are demo statuses</Badge>} />
    <div className="onboarding-layout">
      <Panel className="onboarding-panel">
        <div className="step-progress">{steps.map((label, index) => <div className={`step-item ${index === step ? 'step-active' : ''} ${index < step ? 'step-complete' : ''}`} key={label}><span>{index < step ? <Check size={14} /> : index + 1}</span><small>{label}</small>{index < steps.length - 1 && <i />}</div>)}</div>
        <div className="onboarding-form">
          {step === 0 && <><div className="step-title"><span><UserRound size={19} /></span><div><h2>Customer details</h2><p>Capture the investor’s contact information.</p></div></div><div className="form-grid"><FormField label="Full name"><input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Ananya Sharma" /></FormField><FormField label="City"><select value={city} onChange={(event) => setCity(event.target.value)}>{['Mumbai', 'Bengaluru', 'Delhi', 'Pune', 'Kolkata', 'Hyderabad', 'Chennai', 'Ahmedabad', 'Jaipur', 'Kochi'].map((value) => <option key={value}>{value}</option>)}</select></FormField></div><div className="form-grid"><FormField label="Email address"><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.in" /></FormField><FormField label="Mobile number"><input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+91 98765 43210" /></FormField></div></>}
          {step === 1 && <><div className="step-title"><span><Landmark size={19} /></span><div><h2>SIP preferences</h2><p>Record the customer’s selected scheme and preferences.</p></div></div><FormField label="Selected scheme"><select value={scheme} onChange={(event) => setScheme(event.target.value)}>{schemes.map((value) => <option key={value}>{value}</option>)}</select></FormField><div className="form-grid"><FormField label="Monthly SIP amount (₹)"><input type="number" min="500" step="500" value={sip} onChange={(event) => setSip(event.target.value)} /></FormField><FormField label="Preferred SIP date"><select value={date} onChange={(event) => setDate(event.target.value)}>{Array.from({ length: 28 }, (_, index) => String(index + 1)).map((value) => <option key={value}>{value}</option>)}</select></FormField></div><div className="education-note"><span>ⓘ</span> Scheme information is educational. Confirm the investor’s suitability, risk profile and documented instructions before proceeding.</div></>}
          {step === 2 && <><div className="step-title"><span><FileCheck2 size={19} /></span><div><h2>KYC & mandate status</h2><p>Record simulated checklist states. This does not verify identity or establish a payment mandate.</p></div></div><button className={`checklist-row ${kyc ? 'checklist-done' : ''}`} onClick={() => setKyc(!kyc)}><span className="check-indicator">{kyc && <Check size={14} />}</span><span><b>KYC documents received</b><small>Demo checklist only · No document upload or verification</small></span><Badge tone={kyc ? 'green' : 'amber'}>{kyc ? 'Marked received' : 'Pending'}</Badge></button><button className={`checklist-row ${mandate ? 'checklist-done' : ''}`} onClick={() => setMandate(!mandate)}><span className="check-indicator">{mandate && <Check size={14} />}</span><span><b>Payment mandate status</b><small>Demo checklist only · No bank connection or mandate created</small></span><Badge tone={mandate ? 'green' : 'amber'}>{mandate ? 'Marked ready' : 'Pending'}</Badge></button><div className="education-note"><span>!</span> These statuses are for workflow demonstration only and must not be interpreted as verified KYC or an active mandate.</div></>}
          {step === 3 && <><div className="step-title"><span><CheckCircle2 size={19} /></span><div><h2>Review before saving</h2><p>Confirm the information and record a demo onboarding entry.</p></div></div><div className="review-summary">{[['Investor', name], ['Contact', `${email} · ${phone}`], ['City', city], ['Scheme', scheme], ['Monthly SIP', `₹${Number(sip).toLocaleString('en-IN')} · date ${date}`], ['KYC status', kyc ? 'Marked received · demo' : 'Pending · demo'], ['Mandate status', mandate ? 'Marked ready · demo' : 'Pending · demo']].map(([label, value]) => <div key={label}><span>{label}</span><b>{value}</b></div>)}</div></>}
          {error && <div className="form-error">{error}</div>}
          <div className="onboarding-actions">{step > 0 && <Button variant="secondary" onClick={() => { setError(''); setStep((value) => value - 1) }}><ArrowLeft size={15} /> Back</Button>}<span>Step {step + 1} of {steps.length}</span>{step < steps.length - 1 ? <Button onClick={next}>Continue <ArrowRight size={15} /></Button> : <Button onClick={save}><Check size={15} /> Save onboarding</Button>}</div>
        </div>
      </Panel>
      <aside><Panel title="Onboarding at a glance" subtitle="Local demo records"><div className="onboarding-stats"><div><span>Total recorded</span><strong>{onboarding.length}</strong></div><div><span>Complete</span><strong>{onboarding.filter((item) => item.status === 'Complete').length}</strong></div><div><span>In progress</span><strong>{onboarding.filter((item) => item.status !== 'Complete').length}</strong></div></div><div className="demo-check-list"><span><CheckCircle2 size={15} />Input validation</span><span><CheckCircle2 size={15} />Guided progress</span><span><CheckCircle2 size={15} />Saved to investor CRM</span><span><CheckCircle2 size={15} />KYC/mandate demo labels</span></div></Panel></aside>
    </div>
    {onboarding.length > 0 && <Panel title="Recent onboarding records" subtitle="New profiles are also added to your investor CRM"><div className="onboarding-records">{onboarding.slice(0, 5).map((record) => <div className="onboarding-record" key={record.id}><span><b>{record.name}</b><small>{record.email} · {record.phone}</small></span><span><b>{record.scheme}</b><small>₹{record.sipAmount.toLocaleString('en-IN')} / month</small></span><Badge tone={record.status === 'Complete' ? 'green' : 'amber'}>{record.status} · demo</Badge></div>)}</div></Panel>}
  </div>
}
