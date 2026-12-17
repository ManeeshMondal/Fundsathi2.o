import type { Investor, Payment, Task, Transaction } from '../types'
import { calculateRiskScore } from '../utils/risk'

const firstNames = ['Aarav', 'Aditi', 'Ananya', 'Arjun', 'Diya', 'Ishaan', 'Kabir', 'Meera', 'Neha', 'Rohan', 'Saanvi', 'Vikram', 'Priya', 'Rahul', 'Kavya', 'Dev', 'Ira', 'Nikhil', 'Tanvi', 'Aditya', 'Sneha', 'Amit', 'Pooja', 'Karan', 'Riya']
const lastNames = ['Sharma', 'Patel', 'Das', 'Gupta', 'Iyer', 'Mehta', 'Nair', 'Banerjee', 'Reddy', 'Kapoor', 'Joshi', 'Kulkarni', 'Chatterjee', 'Malhotra', 'Verma', 'Rao', 'Sengupta', 'Jain', 'Mukherjee', 'Bose']
const cities = ['Mumbai', 'Bengaluru', 'Delhi', 'Pune', 'Kolkata', 'Hyderabad', 'Chennai', 'Ahmedabad', 'Jaipur', 'Kochi', 'Lucknow', 'Indore', 'Nagpur', 'Bhubaneswar', 'Surat', 'Guwahati']
const schemes = ['Parag Parikh Flexi Cap Fund', 'HDFC Balanced Advantage Fund', 'SBI Bluechip Fund', 'ICICI Prudential Value Discovery', 'Nippon India Growth Fund', 'UTI Nifty 50 Index Fund']
const occupations = ['Salaried professional', 'Business owner', 'Doctor', 'Teacher', 'IT professional', 'Consultant', 'Retired', 'Entrepreneur']
const today = new Date()
const dateOffset = (days: number) => new Date(today.getTime() - days * 86400000).toISOString().slice(0, 10)
const pick = <T,>(values: T[], seed: number) => values[Math.abs(seed) % values.length]

export function createInvestors(): Investor[] {
  return Array.from({ length: 500 }, (_, index) => {
    const seed = index + 1
    const name = `${pick(firstNames, seed * 17)} ${pick(lastNames, seed * 29)}`
    const sipAmount = [1500, 2500, 3000, 5000, 7500, 10000, 15000][seed % 7]
    const riskSignals = [
      ['One recent SIP payment failed', 'Mandate expires in 18 days'],
      ['No portfolio review in 120 days', 'SIP amount unchanged for 2 years'],
      ['Recent redemption activity', 'Two consecutive missed instalments'],
      [],
      ['No recent engagement'],
    ][seed % 5]
    const transactions: Transaction[] = Array.from({ length: 5 }, (_, tx) => ({
      id: `TX-${seed}-${tx + 1}`,
      date: dateOffset((tx * 13 + seed * 3) % 150),
      type: tx === 3 && seed % 9 === 0 ? 'Redemption' : tx === 4 ? 'Purchase' : 'SIP',
      scheme: pick(schemes, seed + tx * 7),
      amount: tx === 3 && seed % 9 === 0 ? -sipAmount * 2 : sipAmount,
      status: tx === 0 && seed % 8 === 0 ? 'Failed' : tx === 1 && seed % 13 === 0 ? 'Pending' : 'Successful',
    }))
    const lastContact = dateOffset((seed * 7) % 160)
    const riskScore = calculateRiskScore(riskSignals, transactions, lastContact)
    const stage = riskScore >= 72 ? 'At risk' : seed % 4 === 0 ? 'New' : seed % 3 === 0 ? 'Growing' : 'Established'
    return {
      id: `INV-${String(seed).padStart(4, '0')}`,
      name,
      email: `${name.toLowerCase().replace(' ', '.')}@example.in`,
      phone: `+91 ${9 + (seed % 2)}${String(100000000 + seed * 7919).slice(0, 9)}`,
      city: pick(cities, seed * 11),
      occupation: pick(occupations, seed * 19),
      joinedAt: dateOffset((seed * 23) % 2400),
      aum: 35000 + ((seed * 18743) % 4200000),
      sipAmount,
      activeSips: 1 + (seed % 5),
      riskScore,
      healthScore: Math.max(0, 100 - riskScore),
      stage,
      lastContact,
      signals: riskSignals,
      engagementHistory: Array.from({ length: 3 }, (_, engagement) => ({
        id: `ENG-${seed}-${engagement + 1}`,
        date: dateOffset((seed * 7 + engagement * 31) % 180),
        type: engagement === 0 ? 'Portfolio review' : engagement === 1 ? 'Follow-up call' : 'Investor check-in',
        note: engagement === 0 ? 'Discussed portfolio progress and investor questions' : engagement === 1 ? 'Follow-up recorded in relationship history' : 'Periodic relationship check-in',
      })),
      transactions,
    }
  })
}

export function createPayments(investors: Investor[]): Payment[] {
  return investors.slice(0, 180).flatMap((investor, index) =>
    Array.from({ length: 6 }, (_, month) => ({
      id: `PAY-${index + 1}-${month + 1}`,
      investorId: investor.id,
      date: dateOffset(month * 30 + (index % 27)),
      amount: investor.sipAmount,
      status: (index + month) % 17 === 0 ? 'Failed' : (index + month) % 19 === 0 ? 'Pending' : 'Successful',
      method: index % 3 === 0 ? 'UPI AutoPay' : index % 3 === 1 ? 'NACH mandate' : 'Net banking',
    })),
  )
}

export function createTasks(investors: Investor[]): Task[] {
  const taskTitles = ['Call about failed SIP payment', 'Schedule portfolio review', 'Confirm mandate renewal', 'Follow up on KYC documents', 'Discuss SIP continuity']
  return Array.from({ length: 18 }, (_, index) => ({
    id: `TASK-${index + 1}`,
    title: taskTitles[index % taskTitles.length],
    investorId: investors[(index * 13 + 4) % investors.length].id,
    priority: index % 4 === 0 ? 'High' : index % 3 === 0 ? 'Low' : 'Medium',
    dueDate: dateOffset(-(index % 5) + 2),
    status: index % 7 === 0 ? 'Done' : index % 3 === 0 ? 'In progress' : 'To do',
    assignee: index % 2 === 0 ? 'You' : 'Priya S.',
    category: index % 2 === 0 ? 'Retention' : 'Review',
  }))
}

export const initialDemo = () => {
  const investors = createInvestors()
  return {
    investors,
    payments: createPayments(investors),
    tasks: createTasks(investors),
    communications: [] as import('../types').Communication[],
    onboarding: [] as import('../types').OnboardingRecord[],
  }
}
