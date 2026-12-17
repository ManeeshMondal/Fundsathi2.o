import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Bot, ChevronRight, Copy, Send, Sparkles, UserRound } from 'lucide-react'
import { Badge, Button, Panel } from '../components/ui'
import { PageHeader } from '../components/AppShell'
import { useAppStore } from '../store/useAppStore'
import { inr, numberIn } from '../utils/format'
import { useToast } from '../components/Toast'

interface ChatMessage { id: string; role: 'user' | 'assistant'; text: string; time: string }
const initialMessages: ChatMessage[] = [{ id: 'welcome', role: 'assistant', text: 'Hi Arjun — I’m your FundSaathi demo copilot. Ask me about your AUM, SIP book, investor priorities or business trends. I can help organise your next actions using the synthetic data in this workspace.', time: 'Just now' }]
const suggestedPrompts = ['Which investors should I contact today?', 'Why did my SIP inflows decline?', 'Show investors with high discontinuation risk', 'Summarise my business this month']

function answerPrompt(prompt: string, data: { investors: ReturnType<typeof useAppStore.getState>['investors']; tasks: ReturnType<typeof useAppStore.getState>['tasks']; payments: ReturnType<typeof useAppStore.getState>['payments'] }) {
  const q = prompt.toLowerCase()
  const totalAum = data.investors.reduce((sum, item) => sum + item.aum, 0)
  const totalSip = data.investors.reduce((sum, item) => sum + item.sipAmount, 0)
  const highRisk = data.investors.filter((item) => item.riskScore >= 72).sort((a, b) => b.riskScore - a.riskScore)
  const failed = data.payments.filter((item) => item.status === 'Failed')
  const openTasks = data.tasks.filter((item) => item.status !== 'Done')
  if (/contact|today|priority|reach out/.test(q)) {
    const urgent = highRisk.slice(0, 5)
    return `I’d start with ${urgent.length} high-risk investors who have the strongest demo signals: ${urgent.map((item) => `${item.name} (${item.riskScore}/100)`).join(', ')}. There are ${numberIn(failed.length)} failed payments in the sample and ${numberIn(openTasks.length)} open tasks. Review each profile, confirm the context, then create a supportive follow-up.`
  }
  if (/high risk|risk|discontinu/.test(q)) {
    return `I found ${numberIn(highRisk.length)} investors in the high demo-risk band (score 72+). The most common signals are payment disruption, missed engagement and upcoming mandate expiry. Open the risk queue to review the transparent signal breakdown and create follow-ups.`
  }
  if (/inflow|declin|sip/.test(q)) {
    return `Your current synthetic monthly SIP run-rate is about ${inr(totalSip)} across ${numberIn(data.investors.reduce((sum, item) => sum + item.activeSips, 0))} active SIPs. In this sample, ${numberIn(failed.length)} payment records are marked failed and ${numberIn(data.payments.filter((item) => item.status === 'Pending').length)} are pending. A useful next step is to review mandate and payment failures by due date; this demo data does not represent actual market movements.`
  }
  if (/summary|business|month|performance|aum/.test(q)) {
    return `Business snapshot (synthetic): total AUM ${inr(totalAum)}, investor relationships ${numberIn(data.investors.length)}, and monthly SIP run-rate ${inr(totalSip)}. ${numberIn(highRisk.length)} investors are flagged high-risk by the demo scoring model and ${numberIn(openTasks.length)} tasks remain open. Consider a focused payment recovery and review cadence this week.`
  }
  if (/task|follow/.test(q)) {
    return `You have ${numberIn(openTasks.length)} open follow-ups. ${numberIn(openTasks.filter((task) => task.priority === 'High').length)} are high priority. I can’t perform outreach automatically, but I can help prioritise a human-reviewed task list. Visit Tasks & workflows to assign a deadline or move work across the board.`
  }
  return `I can help with investor priorities, SIP risk signals, payment summaries and business performance. Based on the demo workspace, there are ${numberIn(data.investors.length)} investors and ${inr(totalAum, true)} in synthetic AUM. Try one of the suggested questions or ask about a specific workflow.`
}

export default function Copilot() {
  const { investors, tasks, payments } = useAppStore()
  const { notify } = useToast()
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, typing])
  const send = (text: string) => {
    const prompt = text.trim()
    if (!prompt || typing) return
    setInput('')
    setMessages((items) => [...items, { id: `u-${Date.now()}`, role: 'user', text: prompt, time: 'Just now' }])
    setTyping(true)
    window.setTimeout(() => {
      setMessages((items) => [...items, { id: `a-${Date.now()}`, role: 'assistant', text: answerPrompt(prompt, { investors, tasks, payments }), time: 'Just now' }])
      setTyping(false)
    }, 750)
  }
  const copy = async (text: string) => { await navigator.clipboard.writeText(text); notify('Response copied to clipboard.') }
  const clear = () => { setMessages(initialMessages); notify('Conversation history cleared.') }
  return <div className="page-stack">
    <PageHeader eyebrow="AI-POWERED BUSINESS ASSISTANT" title="Distributor Copilot" subtitle="Ask natural-language questions about your demo workspace and turn insights into action." actions={<Badge tone="purple"><Sparkles size={12} /> Simulated AI</Badge>} />
    <div className="copilot-layout">
      <Panel className="chat-panel">
        <div className="chat-panel-heading"><span className="chat-bot-icon"><Bot size={19} /></span><div><b>FundSaathi Copilot</b><small><i className="online-dot" /> Demo assistant · Workspace-aware</small></div><button className="text-button" onClick={clear}>New conversation</button></div>
        <div className="chat-messages">
          {messages.map((message) => <div key={message.id} className={`chat-message chat-${message.role}`}><div className="chat-avatar">{message.role === 'assistant' ? <Sparkles size={15} /> : <UserRound size={15} />}</div><div className="chat-bubble"><div className="chat-message-meta"><b>{message.role === 'assistant' ? 'FundSaathi AI' : 'You'}</b><small>{message.time}</small>{message.role === 'assistant' && message.id !== 'welcome' && <button title="Copy response" onClick={() => void copy(message.text)}><Copy size={13} /></button>}</div><p>{message.text}</p>{message.role === 'assistant' && message.id !== 'welcome' && <div className="response-source"><span>Based on your demo workspace data</span><Link to="/risk">Open risk insights <ArrowRight size={12} /></Link></div>}</div></div>)}
          {typing && <div className="chat-message chat-assistant"><div className="chat-avatar"><Sparkles size={15} /></div><div className="chat-bubble typing-bubble"><span /><span /><span /></div></div>}
          <div ref={bottomRef} />
        </div>
        {messages.length <= 1 && <div className="suggested-prompts"><span>TRY ASKING</span>{suggestedPrompts.map((prompt) => <button key={prompt} onClick={() => send(prompt)}>{prompt}<ChevronRight size={14} /></button>)}</div>}
        <form className="chat-composer" onSubmit={(event) => { event.preventDefault(); send(input) }}><textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); send(input) } }} placeholder="Ask a question about your business..." rows={1} /><Button type="submit" disabled={!input.trim() || typing} aria-label="Send message"><Send size={16} /></Button><small>Enter to send · Shift + Enter for a new line</small></form>
      </Panel>
      <aside className="copilot-aside">
        <Panel title="Your business context" subtitle="Live from this local demo"><div className="context-stats"><div><span>Portfolio AUM</span><b>{inr(investors.reduce((sum, item) => sum + item.aum, 0), true)}</b></div><div><span>Investors</span><b>{numberIn(investors.length)}</b></div><div><span>Monthly SIP book</span><b>{inr(investors.reduce((sum, item) => sum + item.sipAmount, 0), true)}</b></div><div><span>High-risk signals</span><b className="text-red">{numberIn(investors.filter((item) => item.riskScore >= 72).length)}</b></div></div><Link className="inline-action" to="/analytics">Explore your analytics <ArrowRight size={14} /></Link></Panel>
        <Panel title="Suggested prompts" subtitle="Explore common questions"><div className="prompt-list">{suggestedPrompts.map((prompt) => <button key={prompt} onClick={() => send(prompt)}><Sparkles size={14} />{prompt}<ArrowRight size={13} /></button>)}</div></Panel>
        <div className="ai-disclosure"><Sparkles size={15} /><div><b>Demo AI, human decisions</b><p>Responses are generated locally from synthetic data. They may be incomplete. Verify context and use your professional judgement before acting.</p></div></div>
      </aside>
    </div>
  </div>
}
