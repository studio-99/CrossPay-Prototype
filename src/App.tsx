import { Navigate, Route, Routes } from 'react-router-dom'
import { Coin } from './components/Coin'
import { Float, HeroParallaxScope } from './components/Float'
import { Navbar } from './components/Navbar'
import { PageContainer } from './components/PageContainer'
import { PhoneCard } from './components/PhoneCard'
import { ReceiptCard } from './components/ReceiptCard'
import { RecipientCard } from './components/RecipientCard'
import { Badge, Button, Card, Input, LoadingIndicator, StatusBadge, Toast } from './components/ui'
import { RequireAuth } from './auth/RequireAuth'
import { LoginPage } from './pages/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { SendPage } from './pages/SendPage'
import { ReviewPage } from './pages/ReviewPage'
import { ProcessingPage } from './pages/ProcessingPage'
import { SuccessPage } from './pages/SuccessPage'
import { GlobeSection } from './components/GlobeSection'
import { ComingSoon } from './pages/ComingSoon'
import { DemoPage } from './pages/DemoPage'

function Landing() {
  const scrollToHowItWorks = () => {
    const target = document.getElementById('how-it-works')
    if (!target) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <main className="landing-main">
      <HeroParallaxScope className="hero-3d-section">
        <div className="hero-3d-glow" aria-hidden="true" />
        <div className="hero-3d-collage" aria-hidden="true">
          <Float delay={0.08} duration={5.8} depth={1} className="hero-slot hero-slot-phone">
            <PhoneCard />
          </Float>

          <Float delay={0.16} duration={4.6} depth={0.85} className="hero-slot hero-slot-coin-usd">
            <Coin symbol="$" size="lg" tone="blue" />
          </Float>

          <Float delay={0.24} duration={5.2} depth={0.75} className="hero-slot hero-slot-notification">
            <div className="hero-float-pill">
              <span className="hero-pill-dot" />
              <span>₹5,000 → $59.80 received</span>
            </div>
          </Float>

          <Float delay={0.3} duration={6.2} depth={0.65} className="hero-slot hero-slot-recipient hidden md:block">
            <RecipientCard />
          </Float>

          <Float delay={0.36} duration={6.6} depth={0.55} className="hero-slot hero-slot-receipt hidden md:block">
            <ReceiptCard />
          </Float>

          <Float delay={0.42} duration={4.2} depth={0.35} className="hero-slot hero-slot-coin-inr hero-depth-back hidden md:block">
            <Coin symbol="₹" size="sm" tone="gold" />
          </Float>

          <Float delay={0.48} duration={6.9} depth={0.3} className="hero-slot hero-slot-corridor hero-depth-back hidden md:block">
            <div className="hero-corridor-chip">IN → US</div>
          </Float>
        </div>

        <div className="hero-3d-center">
          <div className="hero-3d-kicker">
            <span className="hero-kicker-mark" />
            CROSS-BORDER PAYMENTS · TESTNET DEMO
          </div>
          <h1 className="hero-3d-title">
            Send across borders.{' '}
            <span className="hero-3d-title-accent">Stay in control.</span>
          </h1>
          <p className="hero-3d-tagline">
            Cross-border payments, as simple as UPI.
          </p>
          <div className="hero-3d-actions">
            <Button as="link" to="/send" size="large">
              Send money <span aria-hidden="true">→</span>
            </Button>
            <Button variant="secondary" size="large" onClick={scrollToHowItWorks}>
              How it works
            </Button>
          </div>
          <p className="hero-3d-trust">
            Sepolia testnet preview · Wallet approval required for real transfers
          </p>
          <small className="hero-demo-note">Demo build on the Sepolia test network.</small>
        </div>
      </HeroParallaxScope>

      <GlobeSection />

      <section id="how-it-works" className="how-section page-container" aria-labelledby="how-title">
        <div className="how-header">
          <Badge tone="neutral">How it works</Badge>
            <h2 id="how-title">Three steps to review a testnet transfer</h2>
        </div>
        <div className="how-grid">
          <Card className="how-card">
            <span className="how-step">01</span>
            <h3>Enter an email or phone</h3>
            <p>Look up a verified CrossPay recipient without copying long addresses.</p>
          </Card>
          <Card className="how-card">
            <span className="how-step">02</span>
            <h3>Review amount &amp; recipient</h3>
            <p>See the exact transfer total clearly before you confirm.</p>
          </Card>
          <Card className="how-card">
            <span className="how-step">03</span>
            <h3>See transfer status</h3>
            <p>Real transfers are submitted to Sepolia and checked for confirmation.</p>
          </Card>
        </div>
      </section>
    </main>
  )
}

function ComponentPreview() {
  return <PageContainer className="placeholder-page"><Badge>UI foundation</Badge><h1>Reusable building blocks</h1><p>Typed components for upcoming payment flows.</p><div className="component-grid"><Card><h3>Inputs</h3><Input label="Email address" placeholder="you@example.com" /><Input label="Amount" placeholder="0.00" hint="Enter an amount in USDC." /></Card><Card><h3>Status & feedback</h3><StatusBadge status="confirmed" /><LoadingIndicator label="Preparing your transfer" /><Toast message="Your details are saved." /></Card></div></PageContainer>
}

export default function App() {
  return <div className="app-shell"><Navbar /><Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/demo" element={<DemoPage />} />
    <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
    <Route path="/send" element={<RequireAuth><SendPage /></RequireAuth>} />
    <Route path="/send/review" element={<RequireAuth><ReviewPage /></RequireAuth>} />
    <Route path="/send/processing" element={<RequireAuth><ProcessingPage /></RequireAuth>} />
    <Route path="/send/success" element={<RequireAuth><SuccessPage /></RequireAuth>} />
    <Route path="/receive" element={<ComingSoon title="Receive" />} />
    <Route path="/activity" element={<ComingSoon title="Transactions" />} />
    <Route path="/activity/:id" element={<ComingSoon title="Transaction details" />} />
    <Route path="/components" element={<ComponentPreview />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes><footer className="site-footer"><span>© 2026 CrossPay · S.H.I.E.L.D-X</span><span>Demo experience · Test data only</span></footer></div>
}
