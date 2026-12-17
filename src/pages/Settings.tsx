import { useRef, useState } from 'react'
import { Bell, Download, FileUp, Moon, RotateCcw, Sun, Upload } from 'lucide-react'
import { Badge, Button, Panel } from '../components/ui'
import { PageHeader } from '../components/AppShell'
import { useToast } from '../components/Toast'
import { useAppStore } from '../store/useAppStore'
import type { AppState } from '../store/useAppStore'

const dataKeys = ['investors', 'payments', 'tasks', 'communications', 'onboarding'] as const
type ExportData = Pick<AppState, typeof dataKeys[number]>
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null
const hasFields = (value: unknown, strings: string[], numbers: string[] = [], arrays: string[] = []) => {
  if (!isRecord(value)) return false
  return strings.every((key) => typeof value[key] === 'string') &&
    numbers.every((key) => typeof value[key] === 'number' && Number.isFinite(value[key])) &&
    arrays.every((key) => Array.isArray(value[key]))
}

function isExportData(value: unknown): value is ExportData {
  if (!isRecord(value)) return false
  const candidate = value as Record<string, unknown>
  if (!dataKeys.every((key) => Array.isArray(candidate[key]))) return false
  const investorsValid = (candidate.investors as unknown[]).every((item) =>
    hasFields(item, ['id', 'name', 'email', 'phone', 'city', 'joinedAt', 'stage', 'lastContact'], ['aum', 'sipAmount', 'activeSips', 'riskScore', 'healthScore'], ['signals', 'transactions']) &&
    (item as Record<string, unknown>).transactions instanceof Array &&
    ((item as Record<string, unknown>).transactions as unknown[]).every((transaction) => hasFields(transaction, ['id', 'date', 'type', 'scheme', 'status'], ['amount'])))
  const tasksValid = (candidate.tasks as unknown[]).every((item) => hasFields(item, ['id', 'title', 'priority', 'dueDate', 'status', 'assignee', 'category']))
  const paymentsValid = (candidate.payments as unknown[]).every((item) => hasFields(item, ['id', 'investorId', 'date', 'status', 'method'], ['amount']))
  const communicationsValid = (candidate.communications as unknown[]).every((item) => hasFields(item, ['id', 'investorId', 'channel', 'language', 'message', 'sentAt', 'status']))
  const onboardingValid = (candidate.onboarding as unknown[]).every((item) => hasFields(item, ['id', 'name', 'phone', 'email', 'scheme', 'status', 'createdAt'], ['sipAmount']))
  return investorsValid && tasksValid && paymentsValid && communicationsValid && onboardingValid
}

export default function Settings() {
  const { theme, setTheme, resetDemo, investors, payments, tasks, communications, onboarding, importData, notificationPreferences, updateNotificationPreferences } = useAppStore()
  const { notify } = useToast()
  const fileInput = useRef<HTMLInputElement>(null)
  const [importError, setImportError] = useState('')
  const exportData: ExportData = { investors, payments, tasks, communications, onboarding }
  const exportBackup = () => {
    const anchor = document.createElement('a')
    anchor.href = URL.createObjectURL(new Blob([JSON.stringify({ version: 2, exportedAt: new Date().toISOString(), data: exportData }, null, 2)], { type: 'application/json' }))
    anchor.download = 'fundsaathi-demo-backup.json'
    anchor.click()
    URL.revokeObjectURL(anchor.href)
    notify('Demo data backup downloaded.')
  }
  const importFile = (file?: File) => {
    if (!file) return
    setImportError('')
    const reader = new FileReader()
    reader.onerror = () => setImportError('Could not read the selected file. Please try another JSON backup.')
    reader.onload = () => {
      try {
        const parsed: unknown = JSON.parse(String(reader.result))
        const payload = parsed && typeof parsed === 'object' && 'data' in parsed ? (parsed as { data: unknown }).data : parsed
        if (!isExportData(payload)) {
          setImportError('This file does not look like a FundSaathi backup. Required data arrays were not found.')
          return
        }
        importData(payload)
        notify('Demo backup imported successfully.')
      } catch {
        setImportError('The selected file contains invalid JSON. No workspace data was changed.')
      }
    }
    reader.readAsText(file)
  }
  const reset = () => {
    if (!window.confirm('Reset all local demo data? This replaces your edits with the original synthetic records.')) return
    resetDemo()
    setImportError('')
    notify('Demo data reset to its original state.')
  }
  return <div className="page-stack">
    <PageHeader eyebrow="PREFERENCES & DATA CONTROLS" title="Workspace settings" subtitle="Manage your local demo preferences, data and appearance." actions={<Badge tone="blue">Saved locally in this browser</Badge>} />
    <div className="settings-layout">
      <div className="settings-main">
        <Panel title="Appearance" subtitle="Choose the look that works best for you"><div className="settings-row"><div className="settings-row-icon"><Sun size={17} /></div><div className="settings-row-copy"><b>Workspace theme</b><small>Applied across all FundSaathi screens</small></div><div className="theme-choice"><button className={theme === 'light' ? 'theme-choice-active' : ''} onClick={() => setTheme('light')}><Sun size={15} /> Light</button><button className={theme === 'dark' ? 'theme-choice-active' : ''} onClick={() => setTheme('dark')}><Moon size={15} /> Dark</button></div></div></Panel>
        <Panel title="Notifications" subtitle="Demo preference controls for reminders"><div className="settings-row"><div className="settings-row-icon"><Bell size={17} /></div><div className="settings-row-copy"><b>Priority risk alerts</b><small>Show alerts for investor risk signals and failed payment records</small></div><button role="switch" aria-checked={notificationPreferences.riskAlerts} className={`toggle ${notificationPreferences.riskAlerts ? 'toggle-on' : ''}`} onClick={() => { updateNotificationPreferences({ riskAlerts: !notificationPreferences.riskAlerts }); notify('Local alert preference updated.') }}><i /></button></div><div className="settings-row"><div className="settings-row-icon"><Bell size={17} /></div><div className="settings-row-copy"><b>Weekly business summary</b><small>Preview a summary reminder in this demo workspace</small></div><button role="switch" aria-checked={notificationPreferences.weeklySummary} className={`toggle ${notificationPreferences.weeklySummary ? 'toggle-on' : ''}`} onClick={() => { updateNotificationPreferences({ weeklySummary: !notificationPreferences.weeklySummary }); notify('Summary preference updated.') }}><i /></button></div></Panel>
        <Panel title="Data management" subtitle="Download, restore or reset your synthetic demo workspace"><div className="data-management"><div className="data-action"><span className="data-action-icon"><Download size={17} /></span><span><b>Export workspace data</b><small>Download investors, payments, tasks and messages as JSON.</small></span><Button variant="secondary" onClick={exportBackup}><Download size={14} /> Export backup</Button></div><div className="data-action"><span className="data-action-icon"><FileUp size={17} /></span><span><b>Import workspace backup</b><small>Restore a previously exported FundSaathi JSON backup.</small></span><Button variant="secondary" onClick={() => fileInput.current?.click()}><Upload size={14} /> Choose file</Button><input ref={fileInput} hidden type="file" accept=".json,application/json" onChange={(event) => { importFile(event.target.files?.[0]); event.currentTarget.value = '' }} /></div>{importError && <div className="form-error">{importError}</div>}<div className="data-action data-action-danger"><span className="data-action-icon"><RotateCcw size={17} /></span><span><b>Reset demo data</b><small>Replace all local edits with original synthetic data.</small></span><Button variant="danger" onClick={reset}>Reset demo</Button></div></div></Panel>
        <Panel title="About this demo" subtitle="Designed for product exploration and safe testing"><div className="about-demo"><span>Workspace version <b>FundSaathi AI 2.0</b></span><span>Investor profiles <b>{investors.length.toLocaleString('en-IN')}</b></span><span>Payment records <b>{payments.length.toLocaleString('en-IN')}</b></span><span>Task records <b>{tasks.length.toLocaleString('en-IN')}</b></span><span>Communication records <b>{communications.length.toLocaleString('en-IN')}</b></span><span>Onboarding records <b>{onboarding.length.toLocaleString('en-IN')}</b></span></div><div className="settings-disclaimer">No financial transactions, KYC checks, payment mandates, external messages or live AI/API integrations are enabled. All figures and identities are synthetic.</div></Panel>
      </div>
      <aside className="settings-aside"><div className="settings-profile"><span className="profile-large">AS</span><span><b>Arjun Sharma</b><small>Wealth partner · Mumbai</small><Badge tone="green">Demo workspace</Badge></span></div><div className="settings-tip"><span>✦</span><b>Your demo data stays on this device.</b><p>Changes are stored in browser localStorage. Export a backup before clearing site data or switching browsers.</p></div></aside>
    </div>
  </div>
}
