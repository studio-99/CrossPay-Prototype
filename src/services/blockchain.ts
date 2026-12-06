import type { DemoTransaction, TransactionStage } from '../payment/PaymentContext'

/** Simulates a deterministic testnet settlement. No wallet or network is contacted. */
const runningSettlements = new Map<string, Promise<DemoTransaction>>()

export function submitPayment(
  transaction: DemoTransaction,
  onStage: (stage: TransactionStage, status?: DemoTransaction['status']) => void,
) {
  const existing = runningSettlements.get(transaction.id)
  if (existing) return existing
  const work = (async () => {
    const steps: Array<{ stage: TransactionStage; delay: number; status?: DemoTransaction['status'] }> = [
      { stage: 'details', delay: 450 },
      { stage: 'recipient', delay: 450 },
      { stage: 'submitted', delay: 700, status: 'submitted' },
      { stage: 'confirming', delay: 1100, status: 'pending' },
      { stage: 'confirmed', delay: 0, status: 'confirmed' },
    ]
    for (const step of steps) {
      onStage(step.stage, step.status)
      if (step.delay) await new Promise((resolve) => window.setTimeout(resolve, step.delay))
    }
    return { ...transaction, status: 'confirmed' as const, stage: 'confirmed' as const, timestamp: new Date().toISOString() }
  })()
  runningSettlements.set(transaction.id, work)
  return work
}
