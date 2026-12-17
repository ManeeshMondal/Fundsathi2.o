import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { initialDemo } from '../data/demo'
import type { Communication, Investor, OnboardingRecord, Payment, Task } from '../types'
import { calculateRiskScore, riskBand } from '../utils/risk'

type Theme = 'light' | 'dark'
interface NotificationPreferences { riskAlerts: boolean; weeklySummary: boolean }
interface AppState {
  investors: Investor[]
  payments: Payment[]
  tasks: Task[]
  communications: Communication[]
  onboarding: OnboardingRecord[]
  theme: Theme
  notificationPreferences: NotificationPreferences
  readNotificationIds: string[]
  addInvestor: (investor: Investor) => void
  updateInvestor: (id: string, patch: Partial<Investor>) => void
  deleteInvestor: (id: string) => void
  addTask: (task: Task) => void
  updateTask: (id: string, patch: Partial<Task>) => void
  addCommunication: (item: Communication) => void
  addOnboarding: (record: OnboardingRecord) => void
  retryPayment: (id: string) => void
  setTheme: (theme: Theme) => void
  updateNotificationPreferences: (patch: Partial<NotificationPreferences>) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: (ids: string[]) => void
  resetDemo: () => void
  importData: (data: Pick<AppState, 'investors' | 'payments' | 'tasks' | 'communications' | 'onboarding'>) => void
}

const demo = initialDemo()

export const useAppStore = create<AppState>()(persist((set) => ({
  ...demo,
  theme: 'light',
  notificationPreferences: { riskAlerts: true, weeklySummary: false },
  readNotificationIds: [],
  addInvestor: (investor) => set((state) => ({ investors: [investor, ...state.investors] })),
  updateInvestor: (id, patch) => set((state) => ({ investors: state.investors.map((item) => {
    if (item.id !== id) return item
    const updated = { ...item, ...patch }
    if (patch.signals || patch.transactions || patch.lastContact) {
      updated.riskScore = calculateRiskScore(updated.signals, updated.transactions, updated.lastContact)
      updated.healthScore = 100 - updated.riskScore
      updated.stage = riskBand(updated.riskScore) === 'High' ? 'At risk' : updated.stage === 'At risk' ? 'Established' : updated.stage
    }
    return updated
  }) })),
  deleteInvestor: (id) => set((state) => ({
    investors: state.investors.filter((item) => item.id !== id),
    tasks: state.tasks.filter((item) => item.investorId !== id),
    payments: state.payments.filter((item) => item.investorId !== id),
  })),
  addTask: (task) => set((state) => ({ tasks: [task, ...state.tasks] })),
  updateTask: (id, patch) => set((state) => ({ tasks: state.tasks.map((item) => item.id === id ? { ...item, ...patch } : item) })),
  addCommunication: (item) => set((state) => ({ communications: [item, ...state.communications] })),
  addOnboarding: (record) => set((state) => ({ onboarding: [record, ...state.onboarding] })),
  retryPayment: (id) => set((state) => ({ payments: state.payments.map((item) => item.id === id ? { ...item, status: 'Pending' } : item) })),
  setTheme: (theme) => set({ theme }),
  updateNotificationPreferences: (patch) => set((state) => ({ notificationPreferences: { ...state.notificationPreferences, ...patch } })),
  markNotificationRead: (id) => set((state) => ({ readNotificationIds: state.readNotificationIds.includes(id) ? state.readNotificationIds : [...state.readNotificationIds, id] })),
  markAllNotificationsRead: (ids) => set((state) => ({ readNotificationIds: [...new Set([...state.readNotificationIds, ...ids])] })),
  resetDemo: () => set({ ...initialDemo(), communications: [], onboarding: [], theme: 'light', notificationPreferences: { riskAlerts: true, weeklySummary: false }, readNotificationIds: [] }),
  importData: (data) => set(data),
}), {
  name: 'fundsaathi-ai-v2',
  storage: createJSONStorage(() => localStorage),
  partialize: (state) => ({
    investors: state.investors,
    payments: state.payments,
    tasks: state.tasks,
    communications: state.communications,
    onboarding: state.onboarding,
    theme: state.theme,
    notificationPreferences: state.notificationPreferences,
    readNotificationIds: state.readNotificationIds,
  }),
}))

export type { AppState }
