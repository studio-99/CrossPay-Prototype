import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { ResolvedRecipient } from '../services/users'
import { mockSender } from '../data/mockData'

export type PaymentDraft = {
  id: string
  sender: typeof mockSender
  recipient: string
  recipientEmail: string
  recipientSmartAccount: string
  amount: number
  currency: 'USDC'
}

export type TransactionStatus = 'pending' | 'submitted' | 'confirmed' | 'failed'
export type TransactionStage = 'details' | 'recipient' | 'submitted' | 'confirming' | 'confirmed' | 'failed'
export type DemoTransaction = {
  id: string
  draftId: string
  sender: string
  senderEmail: string
  senderSmartAccount: string
  recipient: string
  recipientEmail: string
  recipientSmartAccount: string
  amount: number
  fee: number
  recipientAmount: number
  currency: 'USDC'
  status: TransactionStatus
  stage: TransactionStage
  transactionHash: string
  network: 'Testnet'
  timestamp: string
  simulated: true
}

type PaymentContextValue = {
  draft: PaymentDraft | null
  transaction: DemoTransaction | null
  setDraft: (recipient: ResolvedRecipient, amount: number) => void
  submitDraft: (draft: PaymentDraft, fee: number) => DemoTransaction
  updateTransaction: (transaction: DemoTransaction) => void
  clearDraft: () => void
}
const PaymentContext = createContext<PaymentContextValue | null>(null)
const TRANSACTION_KEY = 'crosspay-demo-transaction'

function readTransaction(): DemoTransaction | null {
  try {
    const value = localStorage.getItem(TRANSACTION_KEY)
    return value ? JSON.parse(value) as DemoTransaction : null
  } catch { return null }
}

export function PaymentProvider({ children }: { children: ReactNode }) {
  const [draft, setPaymentDraft] = useState<PaymentDraft | null>(null)
  const [transaction, setTransaction] = useState<DemoTransaction | null>(readTransaction)
  const value = useMemo(() => ({
    draft,
    transaction,
    setDraft(recipient: ResolvedRecipient, amount: number) {
      setPaymentDraft({ id: `${Date.now()}`, sender: mockSender, recipient: recipient.name, recipientEmail: recipient.email, recipientSmartAccount: recipient.smartAccount, amount, currency: 'USDC' })
    },
    submitDraft(paymentDraft: PaymentDraft, fee: number) {
      if (transaction?.draftId === paymentDraft.id) return transaction
      const next: DemoTransaction = {
        id: `crosspay-${paymentDraft.id}`, draftId: paymentDraft.id,
        sender: paymentDraft.sender.name, senderEmail: paymentDraft.sender.email, senderSmartAccount: paymentDraft.sender.smartAccount,
        recipient: paymentDraft.recipient, recipientEmail: paymentDraft.recipientEmail, recipientSmartAccount: paymentDraft.recipientSmartAccount,
        amount: paymentDraft.amount, fee, recipientAmount: paymentDraft.amount - fee, currency: paymentDraft.currency,
        status: 'submitted', stage: 'details', transactionHash: '0x7a82...91fc', network: 'Testnet', timestamp: new Date().toISOString(), simulated: true,
      }
      setTransaction(next)
      try { localStorage.setItem(TRANSACTION_KEY, JSON.stringify(next)) } catch { /* session state remains in memory */ }
      return next
    },
    updateTransaction(next: DemoTransaction) {
      setTransaction(next)
      try { localStorage.setItem(TRANSACTION_KEY, JSON.stringify(next)) } catch { /* session state remains in memory */ }
    },
    clearDraft() { setPaymentDraft(null) },
  }), [draft, transaction])
  return <PaymentContext.Provider value={value}>{children}</PaymentContext.Provider>
}

export function usePayment() {
  const value = useContext(PaymentContext)
  if (!value) throw new Error('usePayment must be used inside PaymentProvider')
  return value
}
