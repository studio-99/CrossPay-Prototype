import { Navigate, Route, Routes } from 'react-router-dom'
import { Header } from './components/Header'
import { PageContainer } from './components/PageContainer'
import { Badge, Button, Card, Divider, Input, LoadingIndicator, StatusBadge, Toast } from './components/ui'
import { RequireAuth } from './auth/RequireAuth'
import { LoginPage } from './pages/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { SendPage } from './pages/SendPage'
import { ReviewPage } from './pages/ReviewPage'

function Landing() {
  return (
    <main className="hero page-container">
      <div className="hero-copy">
        <Badge tone="success"><span className="dot" /> A simpler way to send</Badge>
        <h1>Money moves.<br /><span>Life keeps up.</span></h1>
        <p className="hero-description">Send money across borders with the ease of a familiar payment app. Clear fees, every time.</p>
        <div className="hero-actions"><Button as="link" to="/login" size="large">Get started <span aria-hidden="true">→</span></Button><Button as="link" to="/login" variant="secondary" size="large">See how it works</Button></div>
        <div className="trust-note"><span className="shield-icon" aria-hidden="true">✓</span><span>Simple. Safe. Transparent. Fast.</span></div>
      </div>
      <div className="preview-wrap" aria-label="Example payment summary">
        <div className="preview-glow" />
        <Card className="payment-card">
          <div className="card-topline"><span className="eyebrow">PAYMENT PREVIEW</span><span className="secure-label"><span className="lock-icon">⌑</span> Secure</span></div>
          <div className="recipient-row"><div className="avatar">RK</div><div><strong>Rahul Kumar</strong><span className="muted">rahul@example.com</span></div><span className="recipient-check">✓</span></div>
          <Divider />
          <div className="amount-label">You send</div><div className="amount-display">$100<span>.00</span><span className="currency-chip">USDC</span></div>
          <div className="fee-row"><span>Transfer fee</span><span>$0.50</span></div>
          <div className="receive-row"><span>They receive</span><strong>$99.50 <span>USDC</span></strong></div>
          <Button className="full-width" size="large">Review transfer <span aria-hidden="true">→</span></Button>
          <div className="settlement-note"><span className="tiny-check">✓</span> No surprises. Fee shown upfront.</div>
        </Card>
        <div className="floating-note"><div className="floating-icon">↗</div><div><strong>On its way</strong><span>Fast, reliable transfers</span></div></div>
      </div>
    </main>
  )
}

const placeholders: Record<string, { title: string; description: string }> = {
  '/send': { title: 'Send money', description: 'Choose a recipient to get started.' },
  '/send/review': { title: 'Review your transfer', description: 'Review details before a transfer is confirmed.' },
  '/send/processing': { title: 'Transfer processing', description: 'Transfer status updates will appear here.' },
  '/send/success': { title: 'Transfer complete', description: 'Your payment receipt will appear here.' },
  '/receive': { title: 'Receive money', description: 'Your receive details will be available here.' },
  '/activity': { title: 'Activity', description: 'Your recent transfers will appear here.' },
  '/activity/:id': { title: 'Transaction details', description: 'Payment details will appear here.' },
}

function Placeholder({ path }: { path: string }) {
  const page = placeholders[path] ?? placeholders['/dashboard']
  return <PageContainer className="placeholder-page"><Badge tone="neutral">Coming in a later milestone</Badge><h1>{page.title}</h1><p>{page.description}</p><Button variant="secondary" onClick={() => window.history.back()}>Go back</Button></PageContainer>
}

function ComponentPreview() {
  return <PageContainer className="placeholder-page"><Badge>UI foundation</Badge><h1>Reusable building blocks</h1><p>Typed components for upcoming payment flows.</p><div className="component-grid"><Card><h3>Inputs</h3><Input label="Email address" placeholder="you@example.com" /><Input label="Amount" placeholder="0.00" hint="Fees are always shown upfront." /></Card><Card><h3>Status & feedback</h3><StatusBadge status="confirmed" /><LoadingIndicator label="Preparing your transfer" /><Toast message="Your details are saved." /></Card></div></PageContainer>
}

export default function App() {
  return <div className="app-shell"><Header /><Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
    <Route path="/send" element={<RequireAuth><SendPage /></RequireAuth>} />
    <Route path="/send/review" element={<RequireAuth><ReviewPage /></RequireAuth>} />
    <Route path="/send/processing" element={<Placeholder path="/send/processing" />} />
    <Route path="/send/success" element={<Placeholder path="/send/success" />} />
    <Route path="/receive" element={<Placeholder path="/receive" />} />
    <Route path="/activity" element={<Placeholder path="/activity" />} />
    <Route path="/activity/:id" element={<Placeholder path="/activity/:id" />} />
    <Route path="/components" element={<ComponentPreview />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes><footer className="site-footer"><span>© 2026 CrossPay · S.H.I.E.L.D-X</span><span>Demo experience · Test data only</span></footer></div>
}
