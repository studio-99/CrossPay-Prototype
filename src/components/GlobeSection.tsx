import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { GlobeFallback } from './GlobeFallback'

const GlobeScene = lazy(() => import('./GlobeScene'))

class GlobeBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() { return { failed: true } }

  render() {
    return this.state.failed ? <GlobeFallback /> : this.props.children
  }
}

export function GlobeSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [loadGlobe, setLoadGlobe] = useState(false)
  const motionPreference = useReducedMotion()
  const reducedMotion = motionPreference ?? window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    if (!('IntersectionObserver' in window)) { setLoadGlobe(true); return }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setLoadGlobe(true)
      observer.disconnect()
    }, { rootMargin: '120px 0px' })
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  return (
    <motion.section
      ref={sectionRef}
      className="globe-section page-container"
      aria-labelledby="globe-title"
      initial={reducedMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="globe-copy">
        <span className="globe-eyebrow"><i /> Global reach</span>
        <h2 id="globe-title">One platform.<br />Every border.</h2>
        <p>Send from anywhere to the world using stablecoins, settled onchain.</p>
        <div className="globe-stats" aria-label="Demo network details">
          <div><strong>7</strong><span>demo corridors</span></div>
          <div><strong>~3 sec</strong><span>settlement*</span></div>
          <div><strong>~$0.01</strong><span>network fee*</span></div>
        </div>
        <small className="globe-disclaimer">*Demo values on test network</small>
      </div>
      <div className="globe-visual">
        <div className="globe-backlight" aria-hidden="true" />
        {loadGlobe
          ? <GlobeBoundary><Suspense fallback={<GlobeFallback loading />}><GlobeScene reducedMotion={Boolean(reducedMotion)} /></Suspense></GlobeBoundary>
          : <GlobeFallback loading />}
      </div>
    </motion.section>
  )
}
