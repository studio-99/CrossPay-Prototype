import { useEffect, useRef, type KeyboardEvent } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { DemoBadge } from '../DemoBadge'

const SESSION_KEY = 'crosspay:demo-requirements-acknowledged'
let acknowledgedWithoutStorage = false

export function shouldShowDemoRequirements() {
  try { return sessionStorage.getItem(SESSION_KEY) !== 'true' } catch { return !acknowledgedWithoutStorage }
}

type Props = { onStart: () => void }

export function DemoRequirementsDialog({ onStart }: Props) {
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const dialogRef = useRef<HTMLDivElement>(null)
  const startRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    startRef.current?.focus()
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        navigate('/')
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [navigate])

  function keepFocusInside(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Tab') return
    const controls = [...(dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]') ?? [])]
    const first = controls[0]
    const last = controls[controls.length - 1]
    if (!first || !last) return
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
  }

  function startDemo() {
    acknowledgedWithoutStorage = true
    try { sessionStorage.setItem(SESSION_KEY, 'true') } catch { /* keep acknowledgement for this mounted demo */ }
    onStart()
  }

  return <motion.div className="demo-requirements-backdrop" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}>
    <motion.div ref={dialogRef} className="demo-requirements-dialog" role="dialog" aria-modal="true" aria-labelledby="demo-requirements-title" aria-describedby="demo-requirements-intro" onKeyDown={keepFocusInside} initial={reduceMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }} transition={{ duration: reduceMotion ? 0 : 0.24 }}>
      <DemoBadge label="Demo setup" size="small" />
      <h2 id="demo-requirements-title">Prototype Demo Requirements</h2>
      <p id="demo-requirements-intro" className="demo-requirements-emphasis">These requirements apply only to this demo prototype.</p>
      <p className="demo-requirements-copy">This prototype is configured with a fixed demo identity and recipient so the complete payment flow can be demonstrated consistently.</p>
      <div className="demo-requirements-list">
        <section><span className="demo-requirements-icon" aria-hidden="true">◈</span><div><h3>MetaMask for this demo</h3><p>The onchain demo flow expects the MetaMask browser extension to be installed and available. This is a requirement for this prototype demonstration, not a statement that CrossPay can only support MetaMask.</p></div></section>
        <section><span className="demo-requirements-icon" aria-hidden="true">01</span><div><h3>Demo sender identity</h3><p>Use <code>aarav@example.com</code>.</p></div></section>
        <section><span className="demo-requirements-icon" aria-hidden="true">02</span><div><h3>Demo recipient</h3><p>Use <code>rahul@example.com</code>, the prototype’s Account 2 recipient.</p></div></section>
      </div>
      <div className="demo-requirements-actions"><button ref={startRef} type="button" className="button button-primary button-large" onClick={startDemo}>Got it — Start Demo</button><button type="button" className="demo-requirements-back" onClick={() => navigate('/')}>Back to CrossPay</button></div>
      <span className="sr-only" role="status">The demo is paused until you acknowledge these requirements.</span>
    </motion.div>
  </motion.div>
}
