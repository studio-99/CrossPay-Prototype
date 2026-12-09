import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Badge, Button, Card } from '../components/ui'
import { usePayment } from '../payment/PaymentContext'
import { useWallet } from '../hooks/useWallet'
import { useTokenBalance } from '../hooks/useTokenBalance'
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { testToken, testnet, explorerBaseUrl } from '../config/blockchain'
import { prepareTokenTransfer, friendlyWalletError } from '../services/tokenTransfer'
import { useEffect } from 'react'
import { recordBackendTransaction, removeTransaction, saveTransaction } from '../services/transactionHistory'
import { isAddress, type Address } from 'viem'
import { TestnetBanner } from '../components/TestnetBanner'

const money = (value: number) => value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function ReviewPage() {
  const { draft } = usePayment()
  const { user } = useAuth()
  const wallet = useWallet()
  const balance = useTokenBalance()
  const transfer = useWriteContract()
  const hash = transfer.data
  const receipt = useWaitForTransactionReceipt({ hash, chainId: testnet.id, query: { enabled: Boolean(hash), retry: 2 } })
  const navigate = useNavigate()
  const [confirmError, setConfirmError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [flowError, setFlowError] = useState('')
  const [flowStatus, setFlowStatus] = useState<'idle'|'preparing'|'wallet_confirmation'|'pending'|'confirmed'|'failed'|'rejected'>('idle')
  const persistedPhases = useRef(new Set<string>())

  useEffect(() => {
    if (!hash || !wallet.address || !draft || !isAddress(draft.recipientSmartAccount)) return
    setFlowStatus('pending')
    const observedStatus = receipt.data?.status
    const phase = observedStatus ?? (receipt.isError ? 'recheck' : 'pending')
    const phaseKey = `${hash}:${phase}`
    if (persistedPhases.current.has(phaseKey)) return
    persistedPhases.current.add(phaseKey)

    const fallbackStatus = observedStatus === 'success' ? 'Confirmed' : observedStatus === 'reverted' ? 'Failed' : 'Pending'
    const fallbackRecord = {
      hash,
      amount: String(draft.amount),
      token: testToken.symbol,
      sender: wallet.address,
      recipient: draft.recipientSmartAccount,
      status: fallbackStatus as 'Pending' | 'Confirmed' | 'Failed',
      timestamp: new Date().toISOString(),
      network: 'Sepolia' as const,
      explorerUrl: `${explorerBaseUrl}/tx/${hash}`,
    }
    void recordBackendTransaction({
      hash,
      senderAddress: wallet.address,
      recipientAddress: draft.recipientSmartAccount as Address,
      identifier: draft.recipientEmail,
      tokenAddress: testToken.address as Address,
      tokenSymbol: testToken.symbol,
      amount: String(draft.amount),
      chainId: testnet.id,
    }).then((record) => {
      removeTransaction(wallet.address!, hash)
      setFlowStatus(record.status === 'Confirmed' ? 'confirmed' : record.status === 'Failed' ? 'failed' : 'pending')
      setFlowError('')
      if (record.status === 'Confirmed') void balance.refetch()
    }).catch(() => {
      if (observedStatus === 'success' || observedStatus === 'reverted') {
        try { saveTransaction(wallet.address!, fallbackRecord) } catch { /* UI still reflects the actual receipt */ }
        setFlowStatus(observedStatus === 'success' ? 'confirmed' : 'failed')
        setFlowError(observedStatus === 'success'
          ? 'Transfer confirmed onchain, but CrossPay could not save it to backend history. This device has a local fallback record.'
          : 'The onchain transfer failed. CrossPay could not update backend history, so the failure is only shown on this device.')
        if (observedStatus === 'success') void balance.refetch()
      } else {
        try { saveTransaction(wallet.address!, { ...fallbackRecord, status: 'Pending' }) } catch { /* keep the submitted hash visible */ }
        setFlowStatus('pending')
        setFlowError('The transaction was submitted, but CrossPay is still checking its backend record and receipt.')
      }
    })
  }, [hash, wallet.address, draft, receipt.data?.status, receipt.isError])

  if (!draft) return <main className="review-page page-container"><Card className="empty-review"><div className="empty-review-icon">＋</div><h1>No payment to review</h1><p>Start a new payment to continue.</p><Button as="link" to="/send">Send Money</Button></Card></main>
  if (!user || draft.sender.email !== user.email || !Number.isFinite(draft.amount) || draft.amount <= 0 || draft.amount > user.balance) {
    return <main className="review-page page-container"><Card className="empty-review"><Badge tone="warning">Payment needs an update</Badge><h1>Check your payment</h1><p>Your payment details are no longer valid. Review the amount and available balance before continuing.</p><Button as="link" to="/send">Return to Send Money</Button></Card></main>
  }

  const paymentDraft = draft
  const remaining = (balance.balance ?? 0) - paymentDraft.amount

  function confirmPayment() {
    if (submitting) return
    if (!user || !paymentDraft.recipient || !Number.isFinite(paymentDraft.amount) || paymentDraft.amount <= 0 || !Number.isFinite(remaining) || paymentDraft.amount > (balance.balance ?? -1)) {
      setConfirmError('Please review the payment details and available balance before continuing.')
      return
    }
    if (!wallet.address || !wallet.isConnected) { setFlowError('Connect your wallet before sending.'); return }
    if (!wallet.isSupportedNetwork) { setFlowError('Switch your wallet to Sepolia Testnet before sending.'); return }
    if (!testToken.address || !isAddress(paymentDraft.recipientSmartAccount)) { setFlowError('The test token or resolved recipient wallet is not configured.'); return }
    if (balance.balance === null || paymentDraft.amount > balance.balance) { setFlowError('Your test token balance is unavailable or too low.'); return }
    void (async () => {
      try {
        setSubmitting(true); setFlowError(''); setFlowStatus('preparing')
        const request = prepareTokenTransfer(wallet.address!, paymentDraft.recipientSmartAccount as Address, String(paymentDraft.amount))
        setFlowStatus('wallet_confirmation')
        const submittedHash = await transfer.writeContractAsync(request)
        setFlowStatus('pending')
        setFlowError('')
        setSubmitting(false)
        void submittedHash
      } catch (error) {
        const message = friendlyWalletError(error)
        setFlowStatus(message.includes('declined') ? 'rejected' : 'failed')
        setFlowError(message)
        setSubmitting(false)
      }
    })()
  }

  return <main className="review-page page-container"><TestnetBanner />
    <div className="review-heading"><Badge tone="warning">SEPOLIA TESTNET</Badge><h1>Review payment</h1><p>Check the details. Your wallet will ask you to approve the transfer.</p></div>
    <div className="review-layout">
      <Card className="review-card">
        <div className="review-parties"><div className="party"><span className="party-avatar sender-party">{user.name.slice(0,1)}</span><div><small>FROM WALLET</small><strong>{wallet.address ? `${wallet.address.slice(0,6)}…${wallet.address.slice(-4)}` : 'Wallet disconnected'}</strong></div></div><span className="party-arrow" aria-hidden="true">→</span><div className="party"><span className="party-avatar recipient-party">{draft.recipient.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</span><div><small>TO</small><strong>{draft.recipient}</strong><span>{draft.recipientEmail}</span></div><Badge tone="success"><span className="dot" /> Verified</Badge></div></div>
        <div className="review-amounts"><div className="receive-total"><span>You send</span><strong>{money(draft.amount)} <small>{testToken.symbol}</small></strong><span>ERC-20 test token transfer</span></div></div>
        <div className="available-after"><span>Available after payment</span><strong>${money(remaining)} {draft.currency}</strong></div>
      </Card>
      <Card className="settlement-card"><h2>Settlement details</h2><div className="settlement-item"><span className="settlement-symbol">✓</span><div><small>SETTLEMENT</small><strong>ERC-20 {testToken.symbol}</strong><span>Wallet approval required. Sepolia testnet only.</span></div></div><div className="settlement-meta"><div><span>Network</span><strong>{testnet.name}</strong></div><div><span>Available balance</span><strong>{balance.balance === null ? 'Unavailable' : `${money(balance.balance)} ${testToken.symbol}`}</strong></div></div><Badge tone="warning">TESTNET · TEST TOKEN</Badge></Card>
    </div>
    {confirmError && <p className="confirm-error" role="alert">{confirmError}</p>}{flowError && <p className="confirm-error" role="alert">{flowError}</p>}
    {flowStatus !== 'idle' && <p className="fee-transparency" role="status">{flowStatus === 'preparing' ? 'Preparing test token transfer…' : flowStatus === 'wallet_confirmation' ? 'Confirm the transfer in your wallet.' : flowStatus === 'pending' ? <>Transaction pending · <a href={`${explorerBaseUrl}/tx/${hash}`} target="_blank" rel="noreferrer">View on Sepolia explorer</a></> : flowStatus === 'confirmed' ? <>Transfer confirmed on Sepolia. <a href={`${explorerBaseUrl}/tx/${hash}`} target="_blank" rel="noreferrer">View transaction</a></> : flowStatus === 'rejected' ? 'Wallet request was declined.' : flowStatus === 'failed' ? 'Transfer failed.' : ''}</p>}
    <div className="review-actions"><Button size="large" disabled={submitting || flowStatus === 'pending' || flowStatus === 'confirmed' || !wallet.isConnected || !wallet.isSupportedNetwork || !balance.balance || !testToken.address || !isAddress(draft.recipientSmartAccount)} onClick={confirmPayment}>{submitting ? 'Waiting for wallet…' : flowStatus === 'confirmed' ? 'Confirmed' : <>Confirm &amp; Send <span aria-hidden="true">→</span></>}</Button><Button variant="secondary" size="large" onClick={() => navigate('/send')}>Back</Button></div>
  </main>
}
