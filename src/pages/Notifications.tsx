import { useMemo, useState } from 'react'
import { Bell, Check, ChevronRight, CircleAlert, CreditCard, ShieldAlert, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, Button, Panel } from '../components/ui'
import { PageHeader } from '../components/AppShell'
import { useAppStore } from '../store/useAppStore'
import { inr, numberIn, shortDate } from '../utils/format'

interface NotificationItem { id: string; type: 'risk' | 'payment' | 'task' | 'insight'; title: string; description: string; date: string; path: string; icon: typeof Bell }
export default function Notifications() {
  const { investors, payments, tasks, notificationPreferences, readNotificationIds, markNotificationRead, markAllNotificationsRead } = useAppStore()
  const [filter, setFilter] = useState('All')
  const notices = useMemo<NotificationItem[]>(() => {
    const urgentInvestor = notificationPreferences.riskAlerts ? investors.filter((item) => item.riskScore >= 85).slice(0, 6) : []
    const failed = notificationPreferences.riskAlerts ? payments.filter((item) => item.status === 'Failed').slice(0, 6) : []
    const overdue = tasks.filter((item) => item.status !== 'Done' && new Date(item.dueDate) < new Date(new Date().toDateString())).slice(0, 8)
    const items: NotificationItem[] = [
      ...urgentInvestor.map((investor): NotificationItem => ({ id: `risk-${investor.id}`, type: 'risk', title: `Review SIP risk signal for ${investor.name}`, description: `${investor.city} · Score ${investor.riskScore}/100 · ${investor.signals[0] ?? 'Engagement review suggested'}`, date: investor.lastContact, path: `/investors?selected=${investor.id}`, icon: ShieldAlert })),
      ...failed.map((payment): NotificationItem => ({ id: `pay-${payment.id}`, type: 'payment', title: `Payment marked failed · ${inr(payment.amount)}`, description: `${investors.find((item) => item.id === payment.investorId)?.name ?? 'Investor'} · ${payment.method} · Simulated payment record`, date: payment.date, path: '/payments', icon: CreditCard })),
      ...overdue.map((task): NotificationItem => ({ id: `task-${task.id}`, type: 'task', title: `Task overdue: ${task.title}`, description: `${task.assignee} · Due ${shortDate(task.dueDate)}`, date: task.dueDate, path: '/tasks', icon: CircleAlert })),
      ...(notificationPreferences.weeklySummary ? [{ id: 'insight-aum', type: 'insight' as const, title: 'Your monthly SIP book has an opportunity to grow', description: `Current synthetic run-rate: ${inr(investors.reduce((sum, item) => sum + item.sipAmount, 0), true)} across ${numberIn(investors.length)} investors.`, date: new Date().toISOString().slice(0, 10), path: '/analytics', icon: Sparkles }] : []),
    ]
    return items.sort((a, b) => b.date.localeCompare(a.date))
  }, [investors, payments, tasks, notificationPreferences])
  const filtered = notices.filter((item) => filter === 'All' || item.type === filter.toLowerCase())
  const unreadCount = notices.filter((item) => !readNotificationIds.includes(item.id)).length
  return <div className="page-stack">
    <PageHeader eyebrow="ACTIVITY CENTER" title="Notifications" subtitle="Stay on top of investor signals, payments and follow-up reminders." actions={unreadCount ? <Button variant="secondary" onClick={() => markAllNotificationsRead(notices.map((item) => item.id))}><Check size={15} /> Mark all as read</Button> : <Badge tone="green">All caught up</Badge>} />
    <div className="notification-overview"><div><span>Unread</span><strong>{unreadCount}</strong></div><div><span>Risk alerts</span><strong>{notices.filter((item) => item.type === 'risk').length}</strong></div><div><span>Payment alerts</span><strong>{notices.filter((item) => item.type === 'payment').length}</strong></div><div><span>Task reminders</span><strong>{notices.filter((item) => item.type === 'task').length}</strong></div></div>
    <Panel className="notification-panel"><div className="notification-filters">{['All', 'Risk', 'Payment', 'Task', 'Insight'].map((value) => <button key={value} className={filter === value ? 'category-active' : ''} onClick={() => setFilter(value)}>{value}{value === 'All' && <span>{notices.length}</span>}</button>)}</div>
      <div className="notification-list">{filtered.map((item) => {
        const Icon = item.icon
        const isRead = readNotificationIds.includes(item.id)
        return <Link key={item.id} to={item.path} className={`notification-row ${isRead ? 'notification-read' : ''}`} onClick={() => markNotificationRead(item.id)}><span className={`notice-icon notice-${item.type}`}><Icon size={16} /></span><span className="notification-copy"><b>{item.title}</b><small>{item.description}</small><small className="notice-date">{shortDate(item.date)}</small></span>{!isRead && <i className="unread-dot" />}<ChevronRight size={16} className="notice-chevron" /></Link>
      })}{!filtered.length && <div className="empty-inline"><Bell size={16} />No {filter.toLowerCase()} notifications.</div>}</div>
    </Panel>
    <div className="demo-footnote"><Sparkles size={13} /> Alerts are generated from synthetic demo data and do not reflect real investor or payment activity.</div>
  </div>
}
