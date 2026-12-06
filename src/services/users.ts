/** Mock user lookup boundary for future backend integration. */
import { mockRecipient, mockSender } from '../data/mockData'

export async function findUserByEmail(email: string) {
  const users = [mockSender, mockRecipient]
  return users.find((user) => user.email.toLowerCase() === email.trim().toLowerCase()) ?? null
}

export type ResolvedRecipient = typeof mockRecipient

/** Resolves a demo CrossPay identifier without exposing wallet details in the UI. */
export async function resolveRecipient(identifier: string): Promise<ResolvedRecipient | null> {
  const value = identifier.trim().toLowerCase()
  const phoneMatch = value.replace(/\D/g, '') === '9876543210'
  if (value === mockRecipient.email || phoneMatch) return mockRecipient
  return null
}
