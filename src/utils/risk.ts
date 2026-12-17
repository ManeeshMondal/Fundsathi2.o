import type { Transaction } from '../types'

export function calculateRiskScore(signals: string[], transactions: Transaction[], lastContact: string): number {
  const lowered = signals.map((signal) => signal.toLowerCase())
  let score = 0
  if (lowered.some((signal) => /failed|missed|payment/.test(signal))) score += 32
  if (lowered.some((signal) => /mandate|expiry/.test(signal))) score += 28
  if (lowered.some((signal) => /redemption/.test(signal))) score += 22
  if (lowered.some((signal) => /review|inactivity|engagement/.test(signal))) score += 16
  if (lowered.some((signal) => /unchanged|stagnant/.test(signal))) score += 8
  const recentFailedPayment = transactions.some((transaction) =>
    transaction.status === 'Failed' && transaction.type === 'SIP' &&
    (Date.now() - new Date(transaction.date).getTime()) / 86400000 <= 90)
  if (recentFailedPayment && !lowered.some((signal) => /failed|missed|payment/.test(signal))) score += 12
  const daysSinceContact = (Date.now() - new Date(lastContact).getTime()) / 86400000
  if (daysSinceContact > 120) score += 15
  else if (daysSinceContact > 60) score += 7
  return Math.min(100, Math.max(0, score))
}

export function riskBand(score: number): 'Low' | 'Medium' | 'High' {
  return score >= 72 ? 'High' : score >= 40 ? 'Medium' : 'Low'
}
