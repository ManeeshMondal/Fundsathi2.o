export type RiskBand = 'Low' | 'Medium' | 'High'
export type InvestorStage = 'New' | 'Growing' | 'Established' | 'At risk'
export type TaskStatus = 'To do' | 'In progress' | 'Done'

export interface Transaction {
  id: string
  date: string
  type: 'SIP' | 'Purchase' | 'Redemption'
  scheme: string
  amount: number
  status: 'Successful' | 'Pending' | 'Failed'
}

export interface Investor {
  id: string
  name: string
  email: string
  phone: string
  city: string
  occupation: string
  joinedAt: string
  aum: number
  sipAmount: number
  activeSips: number
  riskScore: number
  healthScore: number
  stage: InvestorStage
  lastContact: string
  signals: string[]
  engagementHistory?: { id: string; date: string; type: string; note: string }[]
  transactions: Transaction[]
}

export interface Task {
  id: string
  title: string
  investorId?: string
  priority: 'High' | 'Medium' | 'Low'
  dueDate: string
  status: TaskStatus
  assignee: string
  category: string
}

export interface Payment {
  id: string
  investorId: string
  date: string
  amount: number
  status: 'Successful' | 'Pending' | 'Failed'
  method: string
}

export interface Communication {
  id: string
  investorId: string
  channel: 'WhatsApp' | 'Email' | 'SMS'
  language: string
  message: string
  sentAt: string
  status: 'Sent' | 'Draft'
}

export interface OnboardingRecord {
  id: string
  name: string
  phone: string
  email: string
  scheme: string
  sipAmount: number
  status: 'KYC pending' | 'Mandate pending' | 'Complete'
  createdAt: string
}
