import { useEffect, useRef, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Header } from './components/Header'
import { HeroNetworkScene } from './components/HeroNetworkScene'
import { PageContainer } from './components/PageContainer'
import { Badge, Button, Card, Input, LoadingIndicator, StatusBadge, Toast } from './components/ui'
import { RequireAuth } from './auth/RequireAuth'
import { LoginPage } from './pages/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { SendPage } from './pages/SendPage'
import { ReviewPage } from './pages/ReviewPage'
import { ProcessingPage } from './pages/ProcessingPage'
import { SuccessPage } from './pages/SuccessPage'

function Landing() {
  const heroTitleRef = useRef<HTMLHeadingElement>(null)
  const [heroTitleVisible, setHeroTitleVisible] = useState(false)

  useEffect(() => {
    const heading = heroTitleRef.current
    if (!heading) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      setHeroTitleVisible(true)
      return
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setHeroTitleVisible(true)
        observer.disconnect()
      }
    }, { threshold: 0.15 })

    observer.observe(heading)
    return () => observer.disconnect()
  }, [])

  return (
    <main className="hero page-container">
      <section className="hero-composition" aria-label="CrossPay payment routing">
        <div className="hero-copy">
          <div className="hero-kicker"><span className="hero-kicker-mark" /> PAYMENTS, MADE CLEAR</div>
          <h1 ref={heroTitleRef} className={`hero-title${heroTitleVisible ? ' is-visible' : ''}`}><span className="hero-title-line"><span className="hero-title-material hero-title-two-tone">Send across borders.</span></span><span className="hero-title-line"><span className="hero-title-material hero-title-subline">Stay in control.</span></span></h1>
          <p className="hero-description">Send USDC using a person’s email or phone number. Review the recipient and amount, then approve the transfer from your wallet.</p>
          <div className="hero-actions"><Button as="link" to="/login" size="large">Open CrossPay <span aria-hidden="true">→</span></Button><Button as="link" to="/send" variant="secondary" size="large">How sending works</Button></div>
          <div className="trust-note"><span className="environment-mark" /> Sepolia testnet demo <span className="trust-separator">·</span> No real funds</div>
        </div>
        <div className="network-stage" role="img" aria-label="Payment route from a sender identity, through onchain settlement, to a recipient wallet">
          <HeroNetworkScene />
        </div>
      </section>
    </main>
  )
}

const placeholders: Record<string, { title: string; description: string }> = {
  '/send': { title: 'Send money', description: 'Choose a recipient to get started.' },
  '/send/review': { title: 'Review your transfer', description: 'Review details before a transfer is confirmed.' },
  '/receive': { title: 'Receive money', description: 'Your receive details will be available here.' },
  '/activity': { title: 'Activity', description: 'Your recent transfers will appear here.' },
  '/activity/:id': { title: 'Transaction details', description: 'Payment details will appear here.' },
}

function Placeholder({ path }: { path: string }) {
  const page = placeholders[path] ?? placeholders['/dashboard']
  return <PageContainer className="placeholder-page"><Badge tone="neutral">Coming in a later milestone</Badge><h1>{page.title}</h1><p>{page.description}</p><Button variant="secondary" onClick={() => window.history.back()}>Go back</Button></PageContainer>
}

function ComponentPreview() {
  return <PageContainer className="placeholder-page"><Badge>UI foundation</Badge><h1>Reusable building blocks</h1><p>Typed components for upcoming payment flows.</p><div className="component-grid"><Card><h3>Inputs</h3><Input label="Email address" placeholder="you@example.com" /><Input label="Amount" placeholder="0.00" hint="Enter an amount in USDC." /></Card><Card><h3>Status & feedback</h3><StatusBadge status="confirmed" /><LoadingIndicator label="Preparing your transfer" /><Toast message="Your details are saved." /></Card></div></PageContainer>
}

export default function App() {
  return <div className="app-shell"><Header /><Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
    <Route path="/send" element={<RequireAuth><SendPage /></RequireAuth>} />
    <Route path="/send/review" element={<RequireAuth><ReviewPage /></RequireAuth>} />
    <Route path="/send/processing" element={<RequireAuth><ProcessingPage /></RequireAuth>} />
    <Route path="/send/success" element={<RequireAuth><SuccessPage /></RequireAuth>} />
    <Route path="/receive" element={<Placeholder path="/receive" />} />
    <Route path="/activity" element={<Placeholder path="/activity" />} />
    <Route path="/activity/:id" element={<Placeholder path="/activity/:id" />} />
    <Route path="/components" element={<ComponentPreview />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes><footer className="site-footer"><span>© 2026 CrossPay · S.H.I.E.L.D-X</span><span>Demo experience · Test data only</span></footer></div>
}
