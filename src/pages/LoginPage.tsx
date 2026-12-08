import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Brand } from '../components/Brand'
import { Button, Input, LoadingIndicator } from '../components/ui'

export function LoginPage() {
  const [identifier, setIdentifier] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = identifier.trim()
    if (!value) { setError('Enter your email or phone number.'); return }
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    const validPhone = /^\+?[\d\s()-]{10,15}$/.test(value) && value.replace(/\D/g, '').length >= 10
    if (!validEmail && !validPhone) { setError('Enter a valid email or phone number.'); return }
    setError('')
    setLoading(true)
    window.setTimeout(() => { login(); navigate('/dashboard', { replace: true }) }, 700)
  }

  return <main className="login-layout page-container">
    <section className="login-card" aria-labelledby="login-title">
      <Brand />
      <p className="login-kicker">YOUR MONEY, SIMPLIFIED</p>
      <h1 id="login-title">Welcome back</h1>
      <p className="login-copy">Send money globally,<br />without the crypto complexity.</p>
      <form onSubmit={submit} noValidate>
        <Input label="Email or phone number" type="text" inputMode="email" autoComplete="email" placeholder="aarav@example.com" value={identifier} onChange={(event) => { setIdentifier(event.target.value); if (error) setError('') }} error={error} disabled={loading} />
        <Button type="submit" className="login-submit" size="large" disabled={loading}>{loading ? 'Setting up your account…' : <>Continue <span aria-hidden="true">→</span></>}</Button>
      </form>
      {loading && <LoadingIndicator label="Setting up your CrossPay account…" />}
      <p className="terms-copy">By continuing, you agree to the CrossPay demo terms.</p>
      <div className="demo-note"><span className="demo-dot" /><div><strong>Testnet Demo</strong><span>No real money is used.</span></div></div>
    </section>
    <aside className="login-aside"><div className="aside-mark" aria-hidden="true"><span /><span /></div><p className="aside-kicker">THE CROSSPAY FLOW</p><h2>Recipient first.<br /><span>Your wallet confirms.</span></h2><p>Find someone by email or phone. Review who will receive the payment before your wallet asks you to approve it.</p><div className="aside-footer">IDENTITY <span>→</span> REVIEW <span>→</span> APPROVAL</div></aside>
  </main>
}
