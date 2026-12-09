import { motion, useReducedMotion } from 'framer-motion'

const steps = [
  ['Connect wallet', 'Connect an EVM wallet on Sepolia.', 'The wallet provides your address and reads its configured test-token balance.'],
  ['Find recipient', 'Enter an email or phone number.', 'CrossPay looks up a verified identifier and linked Sepolia wallet.'],
  ['Enter amount', 'Choose an amount of USDC test token.', 'The page checks the connected wallet’s token balance.'],
  ['Review payment', 'Check the recipient and amount.', 'Review presents the ERC-20 transfer details before wallet approval.'],
  ['Confirm onchain', 'Approve the transfer in your wallet.', 'Your wallet signs and submits the token contract call.'],
  ['Settlement status', 'Follow the transaction status.', 'The API checks the submitted transaction and receipt before saving history.'],
]

export function DemoFlowTimeline() {
  const reduce = useReducedMotion()
  return <section className="story-section demo-flow-section" aria-labelledby="demo-flow-title"><div className="story-heading"><span className="story-eyebrow">The prototype flow</span><h2 id="demo-flow-title">From identifier to settlement</h2><p>Six moments in one Sepolia test-token journey.</p></div><div className="demo-flow-list">{steps.map(([title, user, behind], i) => <motion.article key={title} className="demo-flow-step" initial={reduce ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: reduce ? 0 : 0.45, delay: reduce ? 0 : i * 0.035 }}><span className="demo-flow-number">{String(i + 1).padStart(2, '0')}</span><div><h3>{title}</h3><p><strong>You see:</strong> {user}</p><p><strong>Behind the scenes:</strong> {behind}</p></div></motion.article>)}</div></section>
}
