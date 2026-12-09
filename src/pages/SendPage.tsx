import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Badge, Button, Card, Input, LoadingIndicator } from '../components/ui'
import { resolveRecipient, type ResolvedRecipient } from '../services/users'
import { usePayment } from '../payment/PaymentContext'
import { useWallet } from '../hooks/useWallet'
import { useTokenBalance } from '../hooks/useTokenBalance'
import { Button as UiButton } from '../components/ui'
import { testToken } from '../config/blockchain'
import { TestnetBanner } from '../components/TestnetBanner'

function formatMoney(value: number) {
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)
}

function formatCompactMoney(value: number) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(value)
}

export function SendPage() {
  const { user } = useAuth()
  const wallet = useWallet()
  const tokenBalance = useTokenBalance()
  const { draft, setDraft } = usePayment()
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState(() => draft?.recipientEmail ?? '')
  const [recipient, setRecipient] = useState<ResolvedRecipient | null>(null)
  const [resolving, setResolving] = useState(false)
  const [recipientError, setRecipientError] = useState('')
  const [amount, setAmount] = useState(() => draft?.amount.toString() ?? '')
  const [amountError, setAmountError] = useState('')
  if (!user) return null
  const availableBalance = tokenBalance.balance ?? 0

  async function findRecipient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setRecipient(null); setAmount(''); setAmountError(''); setRecipientError('')
    const value = identifier.trim()
    if (!value) { setRecipientError('Enter an email or phone number.'); return }
    setResolving(true)
    await new Promise((resolve) => window.setTimeout(resolve, 450))
    try {
      const result = await resolveRecipient(value)
      setRecipient(result)
      setRecipientError(result ? '' : 'Check the email or phone number and try again.')
    } catch (error) {
      setRecipientError(error instanceof Error ? error.message : 'Recipient lookup is temporarily unavailable.')
    }
    setResolving(false)
  }

  function continueToReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const clean = amount.trim()
    if (!clean) { setAmountError('Enter an amount.'); return }
    const value = Number(clean)
    if (!Number.isFinite(value)) { setAmountError('Enter a valid amount.'); return }
    if (value < 0) { setAmountError('Enter an amount greater than $0.'); return }
    if (value === 0) { setAmountError('Enter an amount greater than $0.'); return }
    if (!wallet.address || !tokenBalance.configured || tokenBalance.balance === null) { setAmountError('Connect your wallet and load the test token balance before continuing.'); return }
    if (value > availableBalance) { setAmountError(`You have $${formatCompactMoney(availableBalance)} ${testToken.symbol} available, but you're trying to send $${formatMoney(value).replace(/\.00$/, '')}.`); return }
    if (!recipient) return
    setAmountError('')
    setDraft(recipient, value)
    navigate('/send/review')
  }

  return <main className="send-page page-container"><TestnetBanner />
    <div className="send-intro"><Badge tone="success">Simple, clear payments</Badge><h1>Send money</h1><p>Send USDC across borders using a CrossPay identifier.</p></div>
    <div className="send-grid"><Card className="send-form-card">
      <div className="sender-summary"><span className="sender-avatar">{user.name.slice(0,1)}</span><div><small>FROM</small><strong>{wallet.address ? `${wallet.address.slice(0,6)}…${wallet.address.slice(-4)}` : user.name}</strong></div><span className="sender-balance">{tokenBalance.balance === null ? 'Balance unavailable' : `$${formatMoney(availableBalance)} ${testToken.symbol} available`}</span></div>
      {!wallet.isConnected ? <div className="wallet-connect-panel"><p>Connect your Sepolia wallet to view your test token balance and send.</p><UiButton onClick={() => wallet.connect()} disabled={wallet.isConnecting}>{wallet.isConnecting ? 'Connecting…' : 'Connect Wallet'}</UiButton></div> : <div className="wallet-connect-panel"><span>{wallet.isSupportedNetwork ? 'SEPOLIA TESTNET' : 'Wrong network — switch to Sepolia'}</span><UiButton variant="secondary" disabled={wallet.isDisconnecting} onClick={() => wallet.disconnect()}>{wallet.isDisconnecting ? 'Disconnecting…' : `Disconnect ${wallet.address?.slice(0,6)}…`}</UiButton>{!wallet.isSupportedNetwork && <UiButton onClick={() => wallet.switchToTestnet()}>Switch network</UiButton>}</div>}
      {!testToken.address && <p className="field-error">Configure VITE_TEST_USDC_ADDRESS to enable test token balance and transfers.</p>}
      {tokenBalance.isLoading && wallet.isConnected && <LoadingIndicator label="Loading test token balance…" />}
      {tokenBalance.error && <p className="field-error">Token balance is unavailable. Check the Sepolia RPC configuration.</p>}
      <form onSubmit={findRecipient} noValidate><Input label="Who are you sending to?" type="text" inputMode="email" autoComplete="off" placeholder="Email or phone number" value={identifier} disabled={resolving} error={recipientError} onChange={(event) => { setIdentifier(event.target.value); setRecipient(null); setAmount(''); if (recipientError) setRecipientError('') }} /><Button type="submit" variant="secondary" className="resolve-button" disabled={resolving}>{resolving ? 'Finding recipient…' : recipient ? 'Find another recipient' : 'Find recipient'}</Button></form>
      {resolving && <LoadingIndicator label="Finding recipient…" />}
      {recipient && <section className="resolved-recipient" aria-label="Resolved recipient"><span className="recipient-avatar">{recipient.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</span><div className="resolved-copy"><strong>{recipient.name}</strong><span>{recipient.email}</span></div><Badge tone="success"><span className="dot" /> Verified</Badge></section>}
      {recipient && <form className="amount-form" onSubmit={continueToReview} noValidate><div className="amount-section-title"><h2>How much?</h2><span>{testToken.symbol} · TESTNET</span></div><Input label="Amount" type="number" inputMode="decimal" min="0" step="0.000001" placeholder="0.00" value={amount} error={amountError} onChange={(event) => { setAmount(event.target.value); if (amountError) setAmountError('') }} /><div className="available-line">Available balance <strong>{tokenBalance.balance === null ? 'Unavailable' : `$${formatMoney(availableBalance)} ${testToken.symbol}`}</strong></div><Button type="submit" className="continue-send" disabled={!wallet.isConnected || !wallet.isSupportedNetwork || !tokenBalance.configured || tokenBalance.balance === null}>Continue <span aria-hidden="true">→</span></Button></form>}
    </Card><aside className="send-side-note"><div className="side-note-icon">✓</div><strong>Payments, made simple</strong><p>Your recipient is found by their email or phone. No wallet addresses to copy.</p><div className="testnet-disclaimer"><span className="dot" /> Testnet transaction<span>Your payment will settle onchain.</span></div></aside></div>
  </main>
}
