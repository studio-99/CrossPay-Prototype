import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Badge, Button, Card } from '../components/ui'
import { usePayment } from '../payment/PaymentContext'

const money = (value: number) => value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function SuccessPage() {
  const { transaction } = usePayment()
  const navigate = useNavigate()
  const [explorerMessage, setExplorerMessage] = useState('')
  if (!transaction || transaction.status !== 'confirmed') return <Navigate to="/dashboard" replace />
  return <main className="success-page page-container"><div className="success-mark" aria-label="Payment confirmed">✓</div><Badge tone="success"><span className="dot" /> Confirmed</Badge><h1>Payment Sent</h1><p className="success-subtitle">Your payment has been successfully settled.</p><Card className="success-card"><div className="success-amount">${money(transaction.amount)} <span>{transaction.currency}</span></div><p className="success-recipient">To <strong>{transaction.recipient}</strong><span>{transaction.recipientEmail}</span></p><div className="success-details"><div><span>Transaction</span><strong>{transaction.transactionHash}</strong></div><div><span>Network</span><strong>{transaction.network}</strong></div><div><span>Recipient received</span><strong>${money(transaction.recipientAmount)} {transaction.currency}</strong></div><div><span>Fee</span><strong>${money(transaction.fee)} {transaction.currency}</strong></div></div><Badge tone="warning">Simulated demo transaction</Badge></Card><div className="success-actions"><Button variant="secondary" size="large" onClick={() => setExplorerMessage('This is a simulated transaction, so no public explorer record exists.')}>View on Explorer</Button><Button size="large" onClick={() => navigate('/dashboard', { replace: true })}>Done</Button></div>{explorerMessage && <p className="explorer-note" role="status">{explorerMessage}</p>}</main>
}
