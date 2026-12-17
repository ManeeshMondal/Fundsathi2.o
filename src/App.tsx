import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import { ToastProvider } from './components/Toast'

const Analytics = lazy(() => import('./pages/Analytics'))
const Communications = lazy(() => import('./pages/Communications'))
const Copilot = lazy(() => import('./pages/Copilot'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Education = lazy(() => import('./pages/Education'))
const Investors = lazy(() => import('./pages/Investors'))
const Notifications = lazy(() => import('./pages/Notifications'))
const Onboarding = lazy(() => import('./pages/Onboarding'))
const Payments = lazy(() => import('./pages/Payments'))
const RiskPage = lazy(() => import('./pages/Risk'))
const Settings = lazy(() => import('./pages/Settings'))
const Tasks = lazy(() => import('./pages/Tasks'))

export default function App() {
  return <ToastProvider><Suspense fallback={<div className="page-loading"><span />Loading workspace...</div>}><Routes>
    <Route element={<AppShell />}>
      <Route index element={<Dashboard />} />
      <Route path="investors" element={<Investors />} />
      <Route path="risk" element={<RiskPage />} />
      <Route path="copilot" element={<Copilot />} />
      <Route path="tasks" element={<Tasks />} />
      <Route path="communications" element={<Communications />} />
      <Route path="onboarding" element={<Onboarding />} />
      <Route path="payments" element={<Payments />} />
      <Route path="education" element={<Education />} />
      <Route path="analytics" element={<Analytics />} />
      <Route path="notifications" element={<Notifications />} />
      <Route path="settings" element={<Settings />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes></Suspense></ToastProvider>
}
