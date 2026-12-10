import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { DemoBadge } from '../components/DemoBadge'
import { PhoneCard } from '../components/PhoneCard'
import { ReceiptCard } from '../components/ReceiptCard'
import { TestnetBanner } from '../components/TestnetBanner'
import { Button } from '../components/ui'
import { DemoFlowTimeline } from '../components/demo/DemoFlowTimeline'
import { PaymentRouteDemo } from '../components/demo/PaymentRouteDemo'
import { PrototypeScreens } from '../components/demo/PrototypeScreens'
import { DemoRequirementsDialog, shouldShowDemoRequirements } from '../components/demo/DemoRequirementsDialog'

export function DemoPage() {
  const reduce = useReducedMotion()
  const [showRequirements, setShowRequirements] = useState(shouldShowDemoRequirements)
  return <main className="crosspay-story page-container">
    {showRequirements && <DemoRequirementsDialog onStart={() => setShowRequirements(false)} />}
    <TestnetBanner />
    <section className="story-hero" aria-labelledby="story-title">
      <div className="story-hero-copy"><DemoBadge label="Prototype walkthrough" size="small"/><span className="story-eyebrow">How CrossPay works</span><h1 id="story-title">Cross-border payments, <span>as simple as UPI.</span></h1><p>Find a recipient by identifier, review a stablecoin test-token transfer, then approve it from your connected wallet. Settlement happens on Sepolia.</p><div className="story-demo-identities" aria-label="Prototype demo identities"><span>Demo sender</span><code>aarav@example.com</code><span className="story-demo-arrow" aria-hidden="true">→</span><span>Demo recipient</span><code>rahul@example.com</code></div><div className="story-hero-actions"><Button as="link" to="/send">Try a Sepolia transfer</Button><a href="#prototype-flow">Explore the flow ↓</a></div><small className="story-accuracy-note">Prototype only · Test token · Wallet approval required</small></div>
      <motion.div className="story-product-collage" initial={reduce ? false : {opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{duration:reduce?0:.6}}><div className="story-collage-phone"><PhoneCard /></div><div className="story-collage-recipient"><span>RECIPIENT LOOKUP</span><strong>Rahul Kumar</strong><small>rahul@example.com · Verified</small></div><div className="story-collage-receipt"><ReceiptCard /></div><DemoBadge label="Illustrative UI" size="small"/></motion.div>
    </section>
    <div id="prototype-flow"><DemoFlowTimeline /></div>
    <PaymentRouteDemo />
    <PrototypeScreens />
    <section className="story-section behind-section"><div className="story-heading"><span className="story-eyebrow">Under the interface</span><h2>What happens behind the UI</h2><p>Your connected wallet performs the onchain action; CrossPay provides recipient lookup and transaction verification.</p></div><ol className="behind-pipeline">{['You','CrossPay interface','Verified recipient lookup','Wallet transaction','ERC-20 test-token transfer','Sepolia network','Transaction confirmation','Recipient'].map((item,i)=><li key={item}><span>{String(i+1).padStart(2,'0')}</span>{item}</li>)}</ol></section>
    <section className="story-section proof-section"><div><span className="story-eyebrow">Prototype / Testnet</span><h2>Real transaction verification</h2><p>A wallet-signed transaction is submitted to Sepolia. CrossPay’s API checks the sender, destination, token, amount, and receipt before recording a result. This page has no specific live history record to display, so it does not show a transaction hash.</p></div><aside><DemoBadge label="Testnet prototype" size="small"/><strong>Onchain transfer path</strong><small>Sepolia test token · Not production infrastructure</small><hr/><span>Production</span><small>Mainnet operations are outside this prototype.</small></aside></section>
    <section className="story-section simplicity-section"><div className="story-heading"><span className="story-eyebrow">The product idea</span><h2>Simple on the surface.<br/>Verifiable underneath.</h2></div><div className="simple-compare"><div><span>User sees</span><strong>Identifier → Amount → Review → Confirm</strong></div><div><span>Under the hood</span><strong>Wallet → Token contract → Network → Confirmation</strong></div></div></section>
    <section className="story-final-cta"><span className="story-eyebrow">CrossPay · Prototype</span><h2>One clear payment flow.<br/>Real onchain settlement.</h2><p>Explore the working Sepolia flow with a connected test wallet.</p><div><Button as="link" to="/send">Try the prototype</Button><Button as="link" to="/dashboard" variant="secondary">Open dashboard</Button><Link to="/">Back to CrossPay</Link></div></section>
  </main>
}
