import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { ResolvedRecipient } from '../services/users'
import { mockSender } from '../data/mockData'

export type PaymentDraft = {
  sender: typeof mockSender
  recipient: string
  recipientEmail: string
  recipientSmartAccount: string
  amount: number
  currency: 'USDC'
}

type PaymentContextValue = { draft: PaymentDraft | null; setDraft: (recipient: ResolvedRecipient, amount: number) => void }
const PaymentContext = createContext<PaymentContextValue | null>(null)

export function PaymentProvider({ children }: { children: ReactNode }) {
  const [draft, setPaymentDraft] = useState<PaymentDraft | null>(null)
  const value = useMemo(() => ({
    draft,
    setDraft(recipient: ResolvedRecipient, amount: number) {
      setPaymentDraft({ sender: mockSender, recipient: recipient.name, recipientEmail: recipient.email, recipientSmartAccount: recipient.smartAccount, amount, currency: 'USDC' })
    },
  }), [draft])
  return <PaymentContext.Provider value={value}>{children}</PaymentContext.Provider>
}

export function usePayment() {
  const value = useContext(PaymentContext)
  if (!value) throw new Error('usePayment must be used inside PaymentProvider')
  return value
}
