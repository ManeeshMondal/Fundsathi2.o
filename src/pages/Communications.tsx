import { useMemo, useState } from 'react'
import { Copy, Mail, MessageCircle, Send, Smartphone, Sparkles } from 'lucide-react'
import { Avatar, Badge, Button, FormField, Panel, SelectField } from '../components/ui'
import { PageHeader } from '../components/AppShell'
import { useToast } from '../components/Toast'
import { useAppStore } from '../store/useAppStore'
import type { Communication } from '../types'
import { shortDate } from '../utils/format'

const templates = ['Payment failure', 'SIP retention', 'Portfolio review', 'KYC documents', 'Mandate expiry']
const copyByTemplate: Record<string, Record<string, string>> = {
  'Payment failure': {
    English: 'Hi {{name}}, we noticed your recent SIP instalment may not have gone through. If you need any help reviewing the payment or mandate, please let us know. We are here to help.',
    Hindi: 'नमस्ते {{name}}, आपकी हाल की SIP किस्त पूरी नहीं हो पाई हो सकती है। भुगतान या मैंडेट की समीक्षा में सहायता चाहिए तो कृपया बताएं। हम मदद के लिए उपलब्ध हैं।',
    Bengali: 'নমস্কার {{name}}, আপনার সাম্প্রতিক SIP কিস্তিটি সম্পন্ন নাও হয়ে থাকতে পারে। পেমেন্ট বা ম্যান্ডেট পর্যালোচনায় সাহায্য চাইলে আমাদের জানান।',
  },
  'SIP retention': {
    English: 'Hi {{name}}, I wanted to check in and see how your investment journey is going. If your goals or cash-flow needs have changed, we can review your existing plan together—there is no obligation to make changes.',
    Hindi: 'नमस्ते {{name}}, मैं आपकी निवेश यात्रा के बारे में जानना चाहता/चाहती था। यदि आपके लक्ष्य या नकदी की ज़रूरतें बदली हैं, तो हम मौजूदा योजना की समीक्षा कर सकते हैं।',
    Bengali: 'নমস্কার {{name}}, আপনার বিনিয়োগের যাত্রা কেমন চলছে তা জানতে চাই। আপনার লক্ষ্য বা নগদ প্রবাহের প্রয়োজন বদলে থাকলে আমরা একসঙ্গে বর্তমান পরিকল্পনা পর্যালোচনা করতে পারি।',
  },
  'Portfolio review': {
    English: 'Hi {{name}}, it may be a good time for our regular portfolio review. Please share a convenient time and we can discuss your goals, time horizon and any changes in your circumstances.',
    Hindi: 'नमस्ते {{name}}, हमारी नियमित पोर्टफोलियो समीक्षा का समय हो सकता है। कृपया सुविधाजनक समय बताएं ताकि हम आपके लक्ष्यों और समय-सीमा पर चर्चा कर सकें।',
    Bengali: 'নমস্কার {{name}}, আমাদের নিয়মিত পোর্টফোলিও পর্যালোচনার সময় হতে পারে। আপনার সুবিধাজনক সময় জানালে আমরা লক্ষ্য ও সময়সীমা নিয়ে আলোচনা করব।',
  },
  'KYC documents': {
    English: 'Hi {{name}}, a reminder that we may need an updated KYC document to complete your records. Please contact me if you would like help understanding the required steps.',
    Hindi: 'नमस्ते {{name}}, आपके रिकॉर्ड पूरे करने के लिए अद्यतन KYC दस्तावेज़ की आवश्यकता हो सकती है। आवश्यक चरणों में सहायता के लिए कृपया संपर्क करें।',
    Bengali: 'নমস্কার {{name}}, আপনার নথি সম্পূর্ণ করতে আপডেট করা KYC নথির প্রয়োজন হতে পারে। প্রয়োজনীয় পদক্ষেপ বুঝতে সাহায্য চাইলে যোগাযোগ করুন।',
  },
  'Mandate expiry': {
    English: 'Hi {{name}}, your SIP payment mandate may need attention soon. Please review its status with your bank or contact me if you need help with the renewal process.',
    Hindi: 'नमस्ते {{name}}, आपके SIP भुगतान मैंडेट पर जल्द ध्यान देने की आवश्यकता हो सकती है। कृपया बैंक में स्थिति देखें या नवीनीकरण प्रक्रिया में सहायता के लिए संपर्क करें।',
    Bengali: 'নমস্কার {{name}}, আপনার SIP পেমেন্ট ম্যান্ডেটে শীঘ্রই মনোযোগ দেওয়া প্রয়োজন হতে পারে। নবীকরণে সাহায্য চাইলে যোগাযোগ করুন।',
  },
}

export default function Communications() {
  const { investors, communications, addCommunication } = useAppStore()
  const { notify } = useToast()
  const [investorId, setInvestorId] = useState(investors[0]?.id ?? '')
  const [template, setTemplate] = useState(templates[0])
  const [language, setLanguage] = useState('English')
  const [channel, setChannel] = useState<Communication['channel']>('WhatsApp')
  const [message, setMessage] = useState<string | null>(null)
  const investor = investors.find((item) => item.id === investorId)
  const suggested = useMemo(() => {
    const body = copyByTemplate[template]?.[language] ?? copyByTemplate[templates[0]].English
    return investor ? body.replaceAll('{{name}}', investor.name.split(' ')[0]) : body.replaceAll('{{name}}', 'there')
  }, [template, language, investor])
  const currentMessage = message ?? suggested
  const useTemplate = () => { setMessage(suggested); notify(`${language} ${template.toLowerCase()} message generated.`) }
  const copy = async () => { await navigator.clipboard.writeText(currentMessage); notify('Message copied to clipboard.') }
  const saveDraft = () => {
    if (!investor || !currentMessage.trim()) { notify('Select an investor and add a message before saving.', 'info'); return }
    addCommunication({ id: `MSG-${Date.now()}`, investorId, channel, language, message: currentMessage, sentAt: new Date().toISOString().slice(0, 10), status: 'Draft' })
    setMessage(null)
    notify(`Draft saved for ${investor.name}.`)
  }
  const send = () => {
    if (!investor) { notify('Select an investor before sending.', 'info'); return }
    if (!currentMessage.trim()) { notify('Add a message before sending.', 'info'); return }
    const item: Communication = { id: `MSG-${Date.now()}`, investorId, channel, language, message: currentMessage, sentAt: new Date().toISOString().slice(0, 10), status: 'Sent' }
    addCommunication(item)
    setMessage(null)
    notify(`Simulated ${channel} message recorded for ${investor.name}.`)
  }
  return <div className="page-stack">
    <PageHeader eyebrow="PERSONALISED INVESTOR ENGAGEMENT" title="Communication studio" subtitle="Draft thoughtful, context-aware messages in the investor’s preferred language." actions={<Badge tone="amber">Sending is simulated</Badge>} />
    <div className="communication-layout">
      <Panel title="Create a message" subtitle="Personalise before recording any communication">
        <div className="form-stack">
          <FormField label="Investor"><select value={investorId} onChange={(event) => { setInvestorId(event.target.value); setMessage(null) }}>{investors.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.city}</option>)}</select></FormField>
          <div className="form-grid"><SelectField label="Message template" value={template} onChange={(value) => { setTemplate(value); setMessage(null) }} options={templates} /><SelectField label="Language" value={language} onChange={(value) => { setLanguage(value); setMessage(null) }} options={['English', 'Hindi', 'Bengali']} /></div>
          <div className="channel-select"><span>Channel</span><div>{(['WhatsApp', 'Email', 'SMS'] as const).map((value) => <button className={channel === value ? 'channel-selected' : ''} key={value} onClick={() => setChannel(value)}>{value === 'WhatsApp' ? <MessageCircle size={15} /> : value === 'Email' ? <Mail size={15} /> : <Smartphone size={15} />}{value}</button>)}</div></div>
          {investor && <div className="message-context"><Avatar name={investor.name} /><span><b>{investor.name}</b><small>{investor.city} · SIP {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(investor.sipAmount)} / month</small></span><Badge tone={investor.riskScore >= 72 ? 'red' : 'green'}>{investor.riskScore >= 72 ? 'Review context' : 'Active'}</Badge></div>}
          <div className="message-editor-header"><span>Message preview</span><button className="generate-link" onClick={useTemplate}><Sparkles size={14} /> Generate draft</button></div>
          <textarea className="message-textarea" value={currentMessage} onChange={(event) => setMessage(event.target.value)} rows={7} aria-label="Message content" />
          <div className="message-disclaimer">Review for accuracy and suitability before using. This demo does not connect to WhatsApp, email or SMS providers.</div>
          <div className="modal-actions"><Button variant="secondary" onClick={() => setMessage(null)} disabled={message === null}>Reset draft</Button><Button variant="secondary" onClick={() => void copy()}><Copy size={14} /> Copy</Button><Button variant="secondary" onClick={saveDraft}>Save draft</Button><Button onClick={send}><Send size={14} /> Simulate send</Button></div>
        </div>
      </Panel>
      <aside className="communication-side">
        <Panel title="Channel preview" subtitle="Approximate message rendering"><div className={`device-preview preview-${channel.toLowerCase()}`}><div className="device-header">{channel === 'WhatsApp' ? <MessageCircle size={16} /> : channel === 'Email' ? <Mail size={16} /> : <Smartphone size={16} />}{channel} preview <span>Demo</span></div>{channel === 'Email' && <div className="email-subject"><small>Subject</small><b>{template} follow-up</b></div>}<div className="device-bubble">{currentMessage}<small>now</small></div><div className="device-footer">{investor?.phone ?? 'Investor contact'} · Preview only</div></div></Panel>
        <Panel title="Recent communication" subtitle="Saved in the shared demo workspace"><div className="comm-history">{communications.slice(0, 6).map((item) => {
          const target = investors.find((value) => value.id === item.investorId)
          return <div className="comm-history-row" key={item.id}><span className="comm-channel-icon">{item.channel === 'WhatsApp' ? <MessageCircle size={15} /> : item.channel === 'Email' ? <Mail size={15} /> : <Smartphone size={15} />}</span><span><b>{target?.name ?? 'Removed investor'}</b><small>{item.channel} · {item.language} · {shortDate(item.sentAt)}</small></span><Badge tone="green">{item.status}</Badge></div>
        })}{!communications.length && <div className="empty-inline"><Sparkles size={15} />Your sent messages will appear here.</div>}</div></Panel>
      </aside>
    </div>
  </div>
}
