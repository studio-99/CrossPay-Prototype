import { useEffect, useState } from 'react'
import { DemoBadge } from './DemoBadge'

const STORAGE_KEY = 'crosspay:testnet-banner-dismissed'

export function TestnetBanner() {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    try { setVisible(localStorage.getItem(STORAGE_KEY) !== 'true') } catch { setVisible(true) }
  }, [])
  function dismiss() {
    setVisible(false)
    try { localStorage.setItem(STORAGE_KEY, 'true') } catch { /* dismissal remains in memory */ }
  }
  if (!visible) return null
  return <div className="testnet-banner" role="status"><DemoBadge label="Testnet" size="small" /><span>Sepolia test network. Test tokens only, no real money.</span><button type="button" aria-label="Dismiss testnet notice" onClick={dismiss}>×</button></div>
}
