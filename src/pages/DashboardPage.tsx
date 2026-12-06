import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Badge, Button, Card } from '../components/ui'

export function DashboardPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  if (!user) return null
  return <main className="dashboard-page page-container">
    <div className="dashboard-heading"><div><Badge tone="success"><span className="dot" /> Testnet Demo</Badge><h1>Good afternoon, {user.name}</h1><p>Your money, at a glance.</p></div><Button variant="secondary" onClick={() => { logout(); navigate('/', { replace: true }) }}>Log out</Button></div>
    <Card className="balance-card"><span className="balance-label">AVAILABLE BALANCE</span><div className="balance-amount">${user.balance.toFixed(2)} <span>{user.currency}</span></div><span className="balance-caption">Testnet Balance · Demo funds only</span><div className="balance-account">Simulated account <span>{user.smartAccount}</span></div></Card>
    <div className="dashboard-actions"><Link to="/send" className="dashboard-action"><span className="action-icon">↗</span><span><strong>Send Money</strong><small>Send across borders</small></span><b>→</b></Link><Link to="/receive" className="dashboard-action"><span className="action-icon receive-icon">↓</span><span><strong>Receive</strong><small>Get paid simply</small></span><b>→</b></Link></div>
    <p className="dashboard-footnote">This demo uses synthetic data. No real funds are available or transferred.</p>
  </main>
}
