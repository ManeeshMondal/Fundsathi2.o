import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity, Bell, BriefcaseBusiness, CalendarCheck, ChevronDown, ChevronLeft, ChevronRight,
  Command, CreditCard, GraduationCap, LayoutDashboard, Menu, MessageCircle, Moon, Search, Settings,
  ShieldAlert, Sparkles, Sun, Users, X,
} from 'lucide-react'
import { Avatar, Badge } from './ui'
import { useAppStore } from '../store/useAppStore'
import { useToast } from './Toast'
import type { Investor } from '../types'

const navigation = [
  { title: 'Workspace', items: [
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/investors', label: 'Investors', icon: Users },
    { to: '/risk', label: 'SIP risk intelligence', icon: ShieldAlert, badge: '12' },
    { to: '/copilot', label: 'AI Copilot', icon: Sparkles, badge: 'AI' },
    { to: '/tasks', label: 'Tasks & workflows', icon: CalendarCheck },
  ] },
  { title: 'Growth', items: [
    { to: '/communications', label: 'Communication studio', icon: MessageCircle },
    { to: '/onboarding', label: 'Onboarding', icon: BriefcaseBusiness },
    { to: '/payments', label: 'Payments', icon: CreditCard },
    { to: '/education', label: 'Fund discovery', icon: GraduationCap },
    { to: '/analytics', label: 'Business intelligence', icon: Activity },
  ] },
]

const titleByPath: Record<string, string> = {
  '/': 'Overview', '/investors': 'Investor CRM', '/risk': 'SIP risk intelligence', '/copilot': 'Distributor Copilot',
  '/tasks': 'Tasks & workflows', '/communications': 'Communication studio', '/onboarding': 'Digital onboarding',
  '/payments': 'SIP payments', '/education': 'Investor education', '/analytics': 'Business intelligence',
  '/notifications': 'Notifications', '/settings': 'Workspace settings',
}

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const { theme, setTheme, investors, tasks, payments, communications, onboarding } = useAppStore()
  const { notify } = useToast()
  const location = useLocation()
  const navigate = useNavigate()
  const pageTitle = titleByPath[location.pathname] ?? 'FundSaathi AI'
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setShowSearch(true)
      } else if (event.key === 'Escape') {
        setShowSearch(false)
        setShowNotifications(false)
        setProfileOpen(false)
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])
  const results = useMemo(() => {
    if (!search.trim()) return []
    const query = search.toLowerCase()
    const investorResults = investors.filter((investor) => `${investor.name} ${investor.city} ${investor.id}`.toLowerCase().includes(query)).slice(0, 5)
    const routeResults = Object.entries(titleByPath).filter(([path, title]) => path !== '/' && title.toLowerCase().includes(query)).slice(0, 3)
    const taskResults = tasks.filter((task) => `${task.title} ${task.assignee} ${task.category} ${task.investorId ?? ''}`.toLowerCase().includes(query)).slice(0, 3).map((task) => ({ kind: 'Task', label: task.title, sub: `${task.status} · ${task.assignee}`, path: '/tasks' }))
    const paymentResults = payments.filter((payment) => {
      const investorName = investors.find((investor) => investor.id === payment.investorId)?.name ?? ''
      return `${payment.id} ${payment.status} ${payment.method} ${investorName}`.toLowerCase().includes(query)
    }).slice(0, 3).map((payment) => ({ kind: 'Payment', label: `${payment.id} · ${payment.status}`, sub: `${payment.method} · ${payment.investorId}`, path: '/payments' }))
    const messageResults = communications.filter((item) => `${item.message} ${item.channel} ${item.language}`.toLowerCase().includes(query)).slice(0, 2).map((item) => ({ kind: 'Message', label: `${item.channel} ${item.status.toLowerCase()}`, sub: item.message.slice(0, 55), path: '/communications' }))
    const onboardingResults = onboarding.filter((item) => `${item.name} ${item.email} ${item.status}`.toLowerCase().includes(query)).slice(0, 2).map((item) => ({ kind: 'Onboarding', label: item.name, sub: item.status, path: '/onboarding' }))
    return [
      ...investorResults.map((investor) => ({ kind: 'Investor', label: investor.name, sub: `${investor.city} · ${investor.id}`, path: `/investors?selected=${investor.id}` })),
      ...taskResults, ...paymentResults, ...messageResults, ...onboardingResults,
      ...routeResults.map(([path, title]) => ({ kind: 'Module', label: title, sub: 'Open workspace', path })),
    ]
  }, [investors, tasks, payments, communications, onboarding, search])

  return <div className={`app-root ${theme === 'dark' ? 'theme-dark' : ''}`}>
    <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'sidebar-mobile-open' : ''}`}>
      <div className="brand-row">
        <div className="brand-mark">f<span>.</span></div>
        {!collapsed && <div className="brand-copy"><strong>fundsaathi<span>AI</span></strong><small>Distributor workspace</small></div>}
        <button className="sidebar-collapse icon-button" onClick={() => setCollapsed(!collapsed)} aria-label="Collapse navigation">{collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}</button>
        <button className="mobile-close icon-button" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={18} /></button>
      </div>
      <button className="workspace-switch" onClick={() => notify('Workspace switcher is a demo control.')}>
        <span className="workspace-avatar">AS</span>{!collapsed && <><span><strong>Arjun Sharma</strong><small>Wealth partner · Mumbai</small></span><ChevronDown size={15} /></>}
      </button>
      <nav className="main-nav">
        {navigation.map((group) => <div className="nav-group" key={group.title}>
          {!collapsed && <div className="nav-heading">{group.title}</div>}
          {group.items.map(({ to, label, icon: Icon, badge }) => <NavLink key={to} to={to} end={to === '/'} title={collapsed ? label : undefined} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}>
            <Icon size={18} strokeWidth={1.8} /><span>{label}</span>{badge && <em>{badge}</em>}
          </NavLink>)}
        </div>)}
      </nav>
      <div className="sidebar-bottom">
        {!collapsed && <div className="sidebar-ai-card"><div className="ai-orb"><Sparkles size={16} /></div><strong>Your AI briefing is ready</strong><p>3 opportunities to grow this week.</p><Link to="/copilot">View recommendations <ChevronRight size={13} /></Link></div>}
        <NavLink to="/notifications" className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`} title={collapsed ? 'Notifications' : undefined}><Bell size={18} /><span>Notifications</span><em className="notif-dot" /></NavLink>
        <NavLink to="/settings" className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`} title={collapsed ? 'Settings' : undefined}><Settings size={18} /><span>Settings</span></NavLink>
        <div className="sidebar-footer">{!collapsed && <span>FundSaathi AI <b>v2.0</b></span>}<span className="demo-dot" />{!collapsed && <span>Demo workspace</span>}</div>
      </div>
    </aside>
    {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}

    <div className="main-area">
      <header className="topbar">
        <div className="topbar-left"><button className="mobile-menu icon-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20} /></button><div className="breadcrumbs">Workspace <ChevronRight size={13} /><strong>{pageTitle}</strong></div></div>
        <div className="topbar-actions">
          <button className="global-search" onClick={() => setShowSearch(true)}><Search size={16} /><span>Search investors, tasks...</span><kbd><Command size={11} /> K</kbd></button>
          <button className="icon-button theme-toggle" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Toggle theme">{theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}</button>
          <div className="relative-control">
            <button className="icon-button notification-button" onClick={() => { setShowNotifications(!showNotifications); setProfileOpen(false) }} aria-label="Show notifications"><Bell size={18} /><i /></button>
            {showNotifications && <div className="top-popover notification-popover"><strong>Today’s alerts</strong>
              <button onClick={() => { navigate('/risk'); setShowNotifications(false) }}><span className="notice-icon notice-red"><ShieldAlert size={15} /></span><span><b>12 SIPs need attention</b><small>Payment or mandate signals detected</small></span></button>
              <button onClick={() => { navigate('/tasks'); setShowNotifications(false) }}><span className="notice-icon notice-blue"><CalendarCheck size={15} /></span><span><b>{tasks.filter((task) => task.status !== 'Done').length} follow-ups are open</b><small>Review your priority queue</small></span></button>
              <button onClick={() => { navigate('/payments'); setShowNotifications(false) }}><span className="notice-icon notice-amber"><CreditCard size={15} /></span><span><b>{payments.filter((payment) => payment.status === 'Failed').length} recent payment failures</b><small>Retry or contact the investor</small></span></button>
              <Link to="/notifications" onClick={() => setShowNotifications(false)}>View notification center</Link>
            </div>}
          </div>
          <div className="relative-control">
            <button className="profile-button" onClick={() => { setProfileOpen(!profileOpen); setShowNotifications(false) }}><Avatar name="Arjun Sharma" size="sm" /><span>Arjun S.</span><ChevronDown size={14} /></button>
            {profileOpen && <div className="top-popover profile-popover"><div className="profile-summary"><Avatar name="Arjun Sharma" /><span><b>Arjun Sharma</b><small>ARN-123456 · Distributor</small></span></div><Link to="/settings" onClick={() => setProfileOpen(false)}><Settings size={15} /> Workspace settings</Link><button onClick={() => { setProfileOpen(false); notify('You are signed in to the demo workspace.') }}>Demo workspace <Badge tone="green">Active</Badge></button></div>}
          </div>
        </div>
      </header>
      <main className="page-content"><Outlet /></main>
      <footer className="app-disclaimer"><span><Sparkles size={12} /> AI features use simulated demo responses. No transactions or investment recommendations are made.</span><span>© 2026 FundSaathi</span></footer>
    </div>
    {showSearch && <div className="command-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowSearch(false) }}>
      <div className="command-panel">
        <div className="command-input"><Search size={18} /><input autoFocus placeholder="Search investors, workflows, modules..." value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => { if (event.key === 'Escape') setShowSearch(false); if (event.key === 'Enter' && results[0]) { navigate(results[0].path); setShowSearch(false); setSearch('') } }} /><kbd>ESC</kbd><button className="icon-button" onClick={() => setShowSearch(false)}><X size={16} /></button></div>
        <div className="command-results">
          {!search && <div className="command-hint"><span>QUICK LINKS</span>{['/investors', '/risk', '/tasks', '/analytics'].map((path) => <button key={path} onClick={() => { navigate(path); setShowSearch(false) }}><Search size={14} />{titleByPath[path]}<kbd>↵</kbd></button>)}</div>}
          {search && results.map((item, index) => <button className="search-result" key={`${item.kind}-${index}`} onClick={() => { navigate(item.path); setShowSearch(false); setSearch('') }}><Avatar name={item.label} size="sm" /><span><b>{item.label}</b><small>{item.sub}</small></span><Badge>{item.kind}</Badge></button>)}
          {search && results.length === 0 && <div className="search-empty">No matches found. Try a name, city or module.</div>}
        </div>
        <div className="command-footer"><span>Search across <b>{investors.length.toLocaleString('en-IN')} investors</b> and your workflows</span><span><kbd>↑↓</kbd> navigate <kbd>↵</kbd> open</span></div>
      </div>
    </div>}
  </div>
}

export function PageHeader({ eyebrow, title, subtitle, actions }: { eyebrow?: string; title: string; subtitle?: string; actions?: React.ReactNode }) {
  return <div className="page-header"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div><div className="page-actions">{actions}</div></div>
}

export function InvestorLink({ investor }: { investor?: Investor }) {
  if (!investor) return <span className="muted">—</span>
  return <Link className="investor-inline" to={`/investors?selected=${investor.id}`}><Avatar name={investor.name} size="sm" /><span>{investor.name}<small>{investor.id}</small></span></Link>
}
