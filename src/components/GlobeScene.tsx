import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Globe, { type GlobeMethods } from 'react-globe.gl'
import { MeshPhongMaterial, type WebGLRenderer } from 'three'
import { globeArcs, globeCities, globeCountries, globeLabels } from './globeData'
import { GlobeFallback } from './GlobeFallback'

type GlobeSceneProps = { reducedMotion: boolean }
const pillMessages = ['₹5,000 → $59.80 received', 'Kolkata → New York', 'Kolkata → London', 'Kolkata → Dubai']

function supportsWebGl() {
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl') ?? canvas.getContext('experimental-webgl')
    if (!context) return false
    ;(context as WebGLRenderingContext).getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

export default function GlobeScene({ reducedMotion }: GlobeSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const globeRef = useRef<GlobeMethods | undefined>(undefined)
  const rendererRef = useRef<WebGLRenderer | null>(null)
  const resizeRendererRef = useRef<(() => void) | null>(null)
  const contextLostRef = useRef<((event: Event) => void) | null>(null)
  const [size, setSize] = useState({ width: 560, height: 560 })
  const [visible, setVisible] = useState(false)
  const [tabVisible, setTabVisible] = useState(() => document.visibilityState === 'visible')
  const [webglFailed, setWebglFailed] = useState(false)
  const [webglSupported] = useState(supportsWebGl)
  const [arcCount, setArcCount] = useState(reducedMotion ? globeArcs.length : 1)
  const [pillIndex, setPillIndex] = useState(0)
  const globeMaterial = useMemo(() => new MeshPhongMaterial({
    color: '#f5f9ff', emissive: '#dceaff', emissiveIntensity: 0.28,
    specular: '#ffffff', shininess: 14,
  }), [])
  const rendererConfig = useMemo(() => ({ antialias: true, alpha: true, powerPreference: 'low-power' as const, precision: 'mediump' as const }), [])
  const disposeGlobe = useCallback(() => {
    const renderer = rendererRef.current
    globeRef.current?.pauseAnimation()
    if (resizeRendererRef.current) window.removeEventListener('resize', resizeRendererRef.current)
    if (renderer && contextLostRef.current) renderer.domElement.removeEventListener('webglcontextlost', contextLostRef.current)
    renderer?.dispose()
    renderer?.forceContextLoss()
    rendererRef.current = null
    resizeRendererRef.current = null
    contextLostRef.current = null
  }, [])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    if (!('IntersectionObserver' in window)) { setVisible(true); return }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '40px' })
    observer.observe(host)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const updateSize = () => setSize({ width: Math.max(300, host.clientWidth), height: Math.max(300, host.clientHeight) })
    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(host)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (reducedMotion || !visible || !tabVisible || arcCount >= globeArcs.length) return
    const timer = window.setTimeout(() => setArcCount((count) => Math.min(count + 1, globeArcs.length)), 520)
    return () => window.clearTimeout(timer)
  }, [arcCount, reducedMotion, tabVisible, visible])

  useEffect(() => {
    if (reducedMotion || !visible || !tabVisible) return
    const timer = window.setInterval(() => setPillIndex((index) => (index + 1) % pillMessages.length), 3600)
    return () => window.clearInterval(timer)
  }, [reducedMotion, tabVisible, visible])

  useEffect(() => {
    const updateVisibility = () => {
      setTabVisible(document.visibilityState === 'visible')
      const instance = globeRef.current
      if (!instance) return
      if (visible && document.visibilityState === 'visible') instance.resumeAnimation()
      else instance.pauseAnimation()
    }
    updateVisibility()
    document.addEventListener('visibilitychange', updateVisibility)
    return () => document.removeEventListener('visibilitychange', updateVisibility)
  }, [visible])

  useEffect(() => {
    if (visible) return
    disposeGlobe()
  }, [disposeGlobe, visible])

  useEffect(() => () => {
    disposeGlobe()
    globeMaterial.dispose()
  }, [disposeGlobe, globeMaterial])

  function handleGlobeReady() {
    const globe = globeRef.current
    if (!globe) return
    const renderer = globe.renderer()
    rendererRef.current = renderer
    const updatePixelRatio = () => {
      const isMobile = window.matchMedia('(max-width: 767px)').matches
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5))
    }
    resizeRendererRef.current = updatePixelRatio
    window.addEventListener('resize', updatePixelRatio)
    updatePixelRatio()
    const controls = globe.controls()
    controls.enableZoom = false
    controls.enablePan = false
    controls.autoRotate = !reducedMotion
    controls.autoRotateSpeed = 0.28
    globe.pointOfView({ lat: 22, lng: 82, altitude: 2.05 }, 0)
    const canvas = renderer.domElement
    const handleContextLost = (event: Event) => {
      event.preventDefault()
      disposeGlobe()
      setWebglFailed(true)
    }
    contextLostRef.current = handleContextLost
    canvas.addEventListener('webglcontextlost', handleContextLost, { once: true })
    if (visible && document.visibilityState === 'visible') globe.resumeAnimation()
    else globe.pauseAnimation()
  }

  if (!webglSupported || webglFailed) return <div ref={hostRef} className="globe-stage"><GlobeFallback /></div>

  const isMobile = window.matchMedia('(max-width: 767px)').matches
  const destinations = isMobile ? globeCities.slice(0, 4) : globeCities
  const routeLimit = isMobile ? 3 : globeArcs.length
  const arcs = reducedMotion ? globeArcs.slice(0, routeLimit) : globeArcs.slice(0, Math.min(arcCount, routeLimit))
  const labels = globeLabels.filter((city) => destinations.includes(city))

  return (
    <div ref={hostRef} className="globe-stage" role="img" aria-label="Animated globe showing demo payment routes from Kolkata to seven destinations">
      <div className={`globe-canvas${visible ? ' is-visible' : ''}`} aria-hidden="true">
        {!visible && <GlobeFallback loading />}
        {visible && (<Globe
          ref={globeRef}
          width={size.width}
          height={size.height}
          backgroundColor="rgba(0,0,0,0)"
          rendererConfig={rendererConfig}
          showGlobe
          showAtmosphere
          atmosphereColor="#9fc1f1"
          atmosphereAltitude={0.14}
          globeMaterial={globeMaterial}
          showGraticules={false}
          enablePointerInteraction={false}
          hexPolygonsData={globeCountries}
          hexPolygonUseDots
          hexPolygonColor={() => '#8eb7ed'}
          hexPolygonAltitude={0.006}
          hexPolygonResolution={3}
          hexPolygonMargin={0.28}
          hexPolygonDotResolution={5}
          hexPolygonsTransitionDuration={0}
          pointsData={destinations}
          pointLat={(point) => (point as typeof globeCities[number]).lat}
          pointLng={(point) => (point as typeof globeCities[number]).lng}
          pointColor={(point) => (point as typeof globeCities[number]).isHub ? '#285bd6' : '#729fe1'}
          pointAltitude={0.012}
          pointRadius={(point) => (point as typeof globeCities[number]).isHub ? 0.32 : 0.2}
          pointResolution={6}
          pointsMerge
          pointsTransitionDuration={0}
          arcsData={arcs}
          arcStartLat={(arc) => (arc as typeof globeArcs[number]).startLat}
          arcStartLng={(arc) => (arc as typeof globeArcs[number]).startLng}
          arcEndLat={(arc) => (arc as typeof globeArcs[number]).endLat}
          arcEndLng={(arc) => (arc as typeof globeArcs[number]).endLng}
          arcColor={() => ['#285bd6', '#89b5f0']}
          arcAltitudeAutoScale={0.34}
          arcStroke={0.55}
          arcDashLength={reducedMotion ? 1 : 0.38}
          arcDashGap={reducedMotion ? 0 : 0.2}
          arcDashInitialGap={0.05}
          arcDashAnimateTime={reducedMotion ? 0 : 2200}
          arcsTransitionDuration={reducedMotion ? 0 : 450}
          ringsData={reducedMotion ? [] : destinations.filter((city) => !city.isHub)}
          ringLat={(city) => (city as typeof globeCities[number]).lat}
          ringLng={(city) => (city as typeof globeCities[number]).lng}
          ringColor={() => '#285bd6'}
          ringMaxRadius={0.8}
          ringPropagationSpeed={0.65}
          ringRepeatPeriod={2100}
          htmlElementsData={labels}
          htmlLat={(city) => (city as typeof globeCities[number]).lat}
          htmlLng={(city) => (city as typeof globeCities[number]).lng}
          htmlElement={(city) => {
            const label = document.createElement('span')
            label.className = 'globe-city-label'
            label.textContent = (city as typeof globeCities[number]).shortName
            return label
          }}
          onGlobeReady={handleGlobeReady}
        />)}
      </div>
      <div className="globe-transfer-pill" aria-hidden="true"><span className="globe-pill-dot" /><span key={pillIndex} className="globe-pill-copy">{pillMessages[pillIndex]}</span></div>
    </div>
  )
}
