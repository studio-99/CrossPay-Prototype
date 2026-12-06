import { useEffect } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Badge, Card } from '../components/ui'
import { usePayment } from '../payment/PaymentContext'
import { submitPayment } from '../services/blockchain'

const steps = [
  { id: 'details', label: 'Payment details verified' },
  { id: 'recipient', label: 'Recipient verified' },
  { id: 'submitted', label: 'Transaction submitted' },
  { id: 'confirming', label: 'Waiting for blockchain confirmation' },
  { id: 'confirmed', label: 'Payment confirmed' },
] as const

export function ProcessingPage() {
  const { transaction, updateTransaction } = usePayment()
  const { debitBalance } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!transaction || transaction.status === 'confirmed') {
      if (transaction?.status === 'confirmed') navigate('/send/success', { replace: true })
      return
    }
    void submitPayment(transaction, (stage, status) => {
      updateTransaction({ ...transaction, stage, status: status ?? transaction.status })
    }).then((completed) => {
      updateTransaction(completed)
      debitBalance(completed.id, completed.amount)
      navigate('/send/success', { replace: true })
    }).catch(() => {
      updateTransaction({ ...transaction, status: 'failed', stage: 'failed' })
    })
  }, [transaction?.id])

  if (!transaction) return <Navigate to="/send/review" replace />
  if (transaction.status === 'confirmed') return <Navigate to="/send/success" replace />
  const currentIndex = steps.findIndex((step) => step.id === transaction.stage)

  return <main className="processing-page page-container"><div className="processing-header"><Badge tone="warning"><span className="dot" /> Testnet demo in progress</Badge><h1>{transaction.status === 'failed' ? 'Payment couldn’t be completed' : 'Sending your payment'}</h1><p>{transaction.status === 'failed' ? 'Your balance has not changed. Please try again.' : 'Your payment is being settled onchain.'}</p></div><Card className="processing-card"><div className="processing-total"><span>${transaction.amount.toFixed(2)} {transaction.currency}</span><small>To {transaction.recipient}</small></div><ol className="timeline">{steps.map((step, index) => {
    const complete = index < currentIndex || transaction.stage === 'confirmed'
    const active = index === currentIndex && transaction.stage !== 'confirmed'
    return <li key={step.id} className={`${complete ? 'is-complete' : ''} ${active ? 'is-active' : ''}`}><span className="timeline-marker">{complete ? '✓' : active ? <span className="spinner" /> : ''}</span><span>{step.label}</span>{active && <small>{step.id === 'confirming' ? 'This usually takes a few seconds.' : 'Please wait…'}</small>}</li>
  })}</ol><div className="processing-note"><span className="settlement-symbol">✓</span><span>CrossPay handles settlement securely. No wallet action is needed.</span></div></Card><p className="processing-disclaimer">Simulated testnet transaction · No real funds are moved</p></main>
}
