import { Badge, Button, Card } from '../components/ui'

export function ComingSoon({ title }: { title: string }) {
  return <main className="coming-soon-page page-container">
    <Card className="coming-soon-card">
      <span className="coming-soon-icon" aria-hidden="true">↗</span>
      <Badge tone="neutral">Coming soon</Badge>
      <h1>{title} is on the way</h1>
      <p>We’re preparing this part of CrossPay. Try the demo to explore the payment flow in the meantime.</p>
      <div className="coming-soon-actions">
        <Button as="link" to="/">Back to home</Button>
        <Button as="link" to="/demo" variant="secondary">Try the demo</Button>
      </div>
    </Card>
  </main>
}
