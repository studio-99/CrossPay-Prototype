/** Synthetic payment service. No money moves and no chain is contacted. */
import { mockTransaction } from '../data/mockData'

/** Flat synthetic demo fee. Replace with backend/relayer estimates in a later milestone. */
export function calculateFee(_amount: number): number {
  return 0.5
}

export function calculatePaymentBreakdown(amount: number) {
  const fee = calculateFee(amount)
  return { amount, fee, recipientAmount: amount - fee }
}

export type PaymentPreview = Pick<typeof mockTransaction, 'amount' | 'fee' | 'recipientReceives' | 'currency'>

export async function getDemoPaymentPreview(): Promise<PaymentPreview> {
  return {
    amount: mockTransaction.amount,
    fee: mockTransaction.fee,
    recipientReceives: mockTransaction.recipientReceives,
    currency: mockTransaction.currency,
  }
}

export async function getDemoTransaction() {
  return mockTransaction
}
