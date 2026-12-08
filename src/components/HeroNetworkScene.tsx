import { useEffect, useRef } from 'react'

/** Lightweight SVG/DOM payment network. No WebGL, textures, or extra runtime. */
export function HeroNetworkScene() {
  const sceneRef = useRef<HTMLDivElement>(null)
  const routeRef = useRef<SVGPathElement>(null)
  const particleRefs = [useRef<SVGCircleElement>(null), useRef<SVGCircleElement>(null)]

  useEffect(() => {
    const scene = sceneRef.current
    const route = routeRef.current
    if (!scene || !route) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finePointer = window.matchMedia('(pointer: fine)')
    const compactViewport = window.matchMedia('(max-width: 700px)')
    let particleCount = compactViewport.matches ? 1 : particleRefs.length
    let visible = false
    let inViewport = false
    let frameId = 0
    let lastTime = 0
    let activeSince = 0
    let x = 0, y = 0, velocityX = 0, velocityY = 0
    let targetX = 0, targetY = 0
    const routeLength = route.getTotalLength()

    const onPointerMove = (event: PointerEvent) => {
      if (!finePointer.matches || reducedMotion.matches) return
      const rect = scene.getBoundingClientRect()
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 4
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * -4
    }
    const onPointerLeave = () => { targetX = 0; targetY = 0 }
    scene.addEventListener('pointermove', onPointerMove, { passive: true })
    scene.addEventListener('pointerleave', onPointerLeave, { passive: true })

    const stop = () => {
      visible = false
      cancelAnimationFrame(frameId)
      frameId = 0
      lastTime = 0
    }
    const tick = (now: number) => {
      if (!visible || reducedMotion.matches) return
      const dt = lastTime ? Math.min((now - lastTime) / 16.67, 2) : 1
      lastTime = now

      if (!reducedMotion.matches && finePointer.matches) {
        velocityX = (velocityX + (targetX - x) * 0.075 * dt) * Math.pow(0.76, dt)
        velocityY = (velocityY + (targetY - y) * 0.075 * dt) * Math.pow(0.76, dt)
        x += velocityX * dt
        y += velocityY * dt
        scene.style.setProperty('--scene-tilt-x', `${x.toFixed(3)}deg`)
        scene.style.setProperty('--scene-tilt-y', `${y.toFixed(3)}deg`)
        scene.style.setProperty('--scene-depth-x', `${(x * 1.25).toFixed(2)}px`)
        scene.style.setProperty('--scene-depth-y', `${(y * -1.25).toFixed(2)}px`)
      }

      if (!reducedMotion.matches && routeLength > 0) {
        const progress = ((now - activeSince) % 10800) / 10800
        particleRefs.slice(0, particleCount).forEach((ref, index) => {
          const particle = ref.current
          if (!particle) return
          const phase = (progress + index * 0.43) % 1
          const point = route.getPointAtLength(routeLength * phase)
          particle.setAttribute('cx', point.x.toFixed(2))
          particle.setAttribute('cy', point.y.toFixed(2))
        })
      }
      frameId = requestAnimationFrame(tick)
    }
    const start = () => {
      if (visible) return
      visible = true
      activeSince = performance.now()
      if (!reducedMotion.matches) frameId = requestAnimationFrame(tick)
    }

    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => {
        inViewport = entry.isIntersecting
        if (inViewport) start()
        else stop()
      }, { threshold: 0.05 })
      : null
    if (observer) observer.observe(scene)
    else { inViewport = true; start() }

    const onMotionPreferenceChange = () => {
      if (reducedMotion.matches) {
        cancelAnimationFrame(frameId)
        frameId = 0
        targetX = targetY = x = y = velocityX = velocityY = 0
        scene.style.setProperty('--scene-tilt-x', '0deg')
        scene.style.setProperty('--scene-tilt-y', '0deg')
        scene.style.setProperty('--scene-depth-x', '0px')
        scene.style.setProperty('--scene-depth-y', '0px')
      } else if (inViewport) { visible = false; start() }
    }
    const onViewportChange = () => { particleCount = compactViewport.matches ? 1 : particleRefs.length }
    reducedMotion.addEventListener('change', onMotionPreferenceChange)
    compactViewport.addEventListener('change', onViewportChange)
    return () => {
      observer?.disconnect()
      stop()
      reducedMotion.removeEventListener('change', onMotionPreferenceChange)
      compactViewport.removeEventListener('change', onViewportChange)
      scene.removeEventListener('pointermove', onPointerMove)
      scene.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  return (
    <div ref={sceneRef} className="hero-scene" aria-hidden="true">
      <div className="hero-scene-frame">
        <div className="hero-scene-backdrop" />
        <svg className="hero-scene-routes" viewBox="0 0 680 340" fill="none" preserveAspectRatio="none">
          <defs>
            <radialGradient id="senderCore"><stop stopColor="#fff" /><stop offset=".48" stopColor="#8fb4dc" /><stop offset="1" stopColor="#285bd6" /></radialGradient>
            <radialGradient id="settlementCore"><stop stopColor="#fff" /><stop offset=".42" stopColor="#f2d5a1" /><stop offset="1" stopColor="#b98b4d" /></radialGradient>
            <radialGradient id="recipientCore"><stop stopColor="#fff" /><stop offset=".48" stopColor="#8fb4dc" /><stop offset="1" stopColor="#285bd6" /></radialGradient>
          </defs>
          <path className="scene-mapline" d="M30 256c63-32 83-110 152-115s101 70 160 49 87-77 146-63 90 71 162 28" />
          <path className="scene-mapline scene-mapline-secondary" d="M20 278c71-32 94-120 168-123s99 69 158 47 84-73 143-59 91 73 166 27" />
          <path className="scene-route-shadow" d="M84 214h145c59 0 62-90 139-90h90c52 0 50 90 126 90" />
          <path className="scene-route-base" d="M84 214h145c59 0 62-90 139-90h90c52 0 50 90 126 90" />
          <path ref={routeRef} className="scene-route-active" d="M84 214h145c59 0 62-90 139-90h90c52 0 50 90 126 90" />
          <circle className="scene-route-marker" cx="84" cy="214" r="18" /><circle className="scene-node-core" cx="84" cy="214" r="8" fill="url(#senderCore)" />
          <circle className="scene-settlement-halo" cx="368" cy="124" r="32" /><circle className="scene-settlement-ring" cx="368" cy="124" r="22" />
          <circle className="scene-route-marker" cx="584" cy="214" r="18" /><circle className="scene-node-core" cx="584" cy="214" r="8" fill="url(#recipientCore)" />
          <circle ref={particleRefs[0]} className="scene-particle scene-particle-main" cx="84" cy="214" r="4.2" />
          <circle ref={particleRefs[1]} className="scene-particle scene-particle-secondary" cx="368" cy="124" r="2.7" />
        </svg>
        <div className="scene-center-object"><span className="scene-center-ring"><i /></span><span className="scene-center-light" /></div>
        <div className="scene-caption scene-caption-sender"><i className="scene-caption-dot" /><span><strong>Sender</strong><small>Identity confirmed</small></span></div>
        <div className="scene-caption scene-caption-settlement"><i className="scene-caption-dot scene-caption-dot-gold" /><span><strong>Settlement</strong><small>USDC · Sepolia</small></span></div>
        <div className="scene-caption scene-caption-recipient"><i className="scene-caption-dot" /><span><strong>Recipient</strong><small>Wallet delivery</small></span></div>
        <div className="scene-direction" aria-hidden="true">PAYMENT ROUTE <span>01 — 03</span></div>
      </div>
    </div>
  )
}
