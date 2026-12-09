import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Button } from '../ui'

const stops = ['Your wallet', 'CrossPay intent', 'Sepolia', 'Recipient']
export function PaymentRouteDemo() {
  const [play, setPlay] = useState(false)
  const reduce = useReducedMotion()
  return <section className="story-section route-demo-section"><div className="story-heading"><span className="story-eyebrow">Visual explanation</span><h2>Watch the payment move</h2><p>This route animation illustrates the process; it does not submit a transaction.</p></div><div className="route-demo"><div className="route-line"><motion.i key={String(play)} initial={{ left: play && !reduce ? '0%' : '50%' }} animate={{ left: play && !reduce ? '100%' : '50%' }} transition={{ duration: reduce ? 0 : 2.5 }} onAnimationComplete={() => setPlay(false)} /></div><div className="route-stops">{stops.map((stop,i)=><div className="route-stop" key={stop}><span className="route-node">{['↗','C','S','•'][i]}</span><strong>{stop}</strong><small>{['Approval','Recipient + amount','ERC-20 transfer','Verified destination'][i]}</small></div>)}</div></div><Button variant="secondary" onClick={()=>{setPlay(false);window.setTimeout(()=>setPlay(true),20)}}>Replay route illustration</Button></section>
}
