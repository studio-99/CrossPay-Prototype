import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Badge, Button, Card } from '../components/ui'
import { testToken } from '../config/blockchain'
import { useWallet } from '../hooks/useWallet'
import { useTokenBalance } from '../hooks/useTokenBalance'
import { useTransactionHistory } from '../hooks/useTransactionHistory'
import { TestnetBanner } from '../components/TestnetBanner'

const addressLabel = (address: string) => `${address.slice(0, 6)}…${address.slice(-4)}`
const amountLabel = (value: number) => value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })

export function DashboardPage() {
  const { logout } = useAuth()
  const wallet = useWallet()
  const balance = useTokenBalance()
  const history = useTransactionHistory(wallet.address)
  const navigate = useNavigate()
  return <main className="dashboard-page page-container"><TestnetBanner />
    <div className="dashboard-heading"><div><Badge tone="warning"><span className="dot" /> Sepolia Testnet · Demo token</Badge><h1>Your wallet</h1><p>Your CrossPay balance, straight from the test token contract.</p></div><div className="dashboard-heading-actions">{wallet.address && <Button variant="secondary" disabled={wallet.isDisconnecting} onClick={() => wallet.disconnect()}>{wallet.isDisconnecting ? 'Disconnecting…' : 'Disconnect'}</Button>}<Button variant="quiet" onClick={() => { logout(); navigate('/', { replace: true }) }}>Log out</Button></div></div>
    {!wallet.isConnected ? <Card className="wallet-empty"><span className="empty-review-icon">↗</span><h2>Connect wallet to view your balance</h2><p>Connect an EVM wallet on Sepolia to see your {testToken.symbol} test token balance.</p><Button onClick={() => wallet.connect()} disabled={wallet.isConnecting}>{wallet.isConnecting ? 'Connecting…' : 'Connect Wallet'}</Button>{wallet.error && <p className="field-error">Wallet connection failed. Check your wallet and try again.</p>}</Card> : <>
      <Card className="balance-card"><span className="balance-label">AVAILABLE BALANCE · {testToken.symbol} TEST TOKEN</span><div className="balance-amount">{balance.isLoading ? 'Loading…' : balance.balance === null ? 'Unavailable' : amountLabel(balance.balance)} <span>{testToken.symbol}</span></div><span className="balance-caption">Sepolia Testnet · ERC-20 token balance</span><div className="balance-account">Connected wallet <span>{wallet.address ? addressLabel(wallet.address) : ''}</span></div>{!wallet.isSupportedNetwork && <div className="wallet-warning">Sepolia is required. <Button size="small" onClick={() => wallet.switchToTestnet()}>Switch network</Button></div>}{!testToken.address && <p className="dashboard-error">Test token is not configured. Set VITE_TEST_USDC_ADDRESS.</p>}{balance.error && <p className="dashboard-error">Balance could not be loaded. Check the Sepolia RPC and token contract settings.</p>}{balance.balance === 0 && !balance.isLoading && <p className="dashboard-error">This wallet has no {testToken.symbol} test tokens yet.</p>}</Card>
    </>}
    <div className="dashboard-actions"><Link to="/send" className="dashboard-action"><span className="action-icon">↗</span><span><strong>Send Money</strong><small>Send test tokens on Sepolia</small></span><b>→</b></Link><Link to="/receive" className="dashboard-action"><span className="action-icon receive-icon">↓</span><span><strong>Receive</strong><small>Receive feature coming soon</small></span><b>→</b></Link></div>
    <section className="history-section"><div className="history-heading"><h2>Recent Transactions</h2><span>{wallet.address ? addressLabel(wallet.address) : 'Connect wallet to view history'}</span></div>{!wallet.address ? <Card className="history-empty">Connect your wallet to see its CrossPay transaction history.</Card> : history.records.length === 0 ? <Card className="history-empty">{history.isLoading ? 'Loading wallet history…' : history.error ? 'Backend history is unavailable. No local legacy records are available.' : 'No CrossPay transactions recorded for this wallet yet.'}</Card> : <>{history.error && <p className="dashboard-error" role="status">Showing legacy device history because backend history is unavailable.</p>}<div className="history-list">{history.records.map((record) => <Card className="history-row" key={record.hash}><div className="history-main"><span className={`history-status status-${record.status.toLowerCase()}`}><i />{record.status}</span><strong>{amountLabel(Number(record.amount))} {record.token}</strong><small>To {addressLabel(record.recipient)}</small><small>{record.source === 'backend' ? 'Saved in CrossPay' : 'Legacy device history'}</small></div><div className="history-meta"><time dateTime={record.timestamp}>{new Date(record.timestamp).toLocaleString()}</time><a href={record.explorerUrl} target="_blank" rel="noreferrer">View on Sepolia explorer ↗</a></div></Card>)}</div></>}</section>
  </main>
}
