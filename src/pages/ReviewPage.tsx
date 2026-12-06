import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Badge, Button, Card } from '../components/ui'
import { usePayment } from '../payment/PaymentContext'
import { calculatePaymentBreakdown } from '../services/payments'

const money = (value: number) => value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function ReviewPage() {
  const { draft, transaction, submitDraft } = usePayment()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [confirmError, setConfirmError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!draft) return <main className="review-page page-container"><Card className="empty-review"><div className="empty-review-icon">＋</div><h1>No payment to review</h1><p>Start a new payment to continue.</p><Button as="link" to="/send">Send Money</Button></Card></main>
  if (!user || draft.sender.email !== user.email || !Number.isFinite(draft.amount) || draft.amount <= 0 || draft.amount > user.balance) {
    return <main className="review-page page-container"><Card className="empty-review"><Badge tone="warning">Payment needs an update</Badge><h1>Check your payment</h1><p>Your payment details are no longer valid. Review the amount and available balance before continuing.</p><Button as="link" to="/send">Return to Send Money</Button></Card></main>
  }

  const paymentDraft = draft
  const { fee, recipientAmount } = calculatePaymentBreakdown(paymentDraft.amount)
  const remaining = user.balance - paymentDraft.amount

  function confirmPayment() {
    if (submitting) return
    if (transaction?.draftId === paymentDraft.id) {
      navigate(transaction.status === 'confirmed' ? '/send/success' : '/send/processing')
      return
    }
    if (!user || !paymentDraft.recipient || !Number.isFinite(paymentDraft.amount) || paymentDraft.amount <= 0 || paymentDraft.amount > user.balance || !Number.isFinite(fee) || fee < 0) {
      setConfirmError('Please review the payment details and available balance before continuing.')
      return
    }
    setSubmitting(true)
    const next = submitDraft(paymentDraft, fee)
    navigate(next.status === 'confirmed' ? '/send/success' : '/send/processing')
  }

  return <main className="review-page page-container">
    <div className="review-heading"><Badge tone="success">One last look</Badge><h1>Review payment</h1><p>Make sure everything looks right before sending.</p></div>
    <div className="review-layout">
      <Card className="review-card">
        <div className="review-parties"><div className="party"><span className="party-avatar sender-party">{user.name.slice(0,1)}</span><div><small>FROM</small><strong>{user.name}</strong></div></div><span className="party-arrow" aria-hidden="true">→</span><div className="party"><span className="party-avatar recipient-party">RK</span><div><small>TO</small><strong>{draft.recipient}</strong><span>{draft.recipientEmail}</span></div><Badge tone="success"><span className="dot" /> Verified</Badge></div></div>
        <div className="review-amounts"><div className="send-total"><span>You send</span><strong>${money(draft.amount)} <small>{draft.currency}</small></strong><span className="fee-line">− ${money(fee)} fee</span></div><div className="receive-total"><span>Recipient receives</span><strong>${money(recipientAmount)} <small>{draft.currency}</small></strong><span>They’ll receive this amount</span></div></div>
        <p className="fee-transparency">Your fee is shown upfront before you confirm.</p>
        <div className="available-after"><span>Available after payment</span><strong>${money(remaining)} {draft.currency}</strong></div>
      </Card>
      <Card className="settlement-card"><h2>Settlement details</h2><div className="settlement-item"><span className="settlement-symbol">✓</span><div><small>SETTLEMENT</small><strong>Onchain settlement</strong><span>Settled on the blockchain using a simulated testnet transaction.</span></div></div><div className="settlement-meta"><div><span>Network</span><strong>Testnet</strong></div><div><span>Estimated confirmation</span><strong>A few seconds</strong></div></div><Badge tone="warning">Demo · No real funds</Badge></Card>
    </div>
    {confirmError && <p className="confirm-error" role="alert">{confirmError}</p>}
    <div className="review-actions"><Button size="large" disabled={submitting} onClick={confirmPayment}>{submitting ? 'Starting secure transfer…' : <>Confirm &amp; Send <span aria-hidden="true">→</span></>}</Button><Button variant="secondary" size="large" onClick={() => navigate('/send')}>Back</Button></div>
  </main>
}
