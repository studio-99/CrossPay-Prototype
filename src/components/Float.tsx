import { createContext, useContext, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'framer-motion'

type ParallaxContextValue = {
  x: MotionValue<number>
  y: MotionValue<number>
}

const ParallaxContext = createContext<ParallaxContextValue | null>(null)

/** Provides spring-smoothed pointer coordinates (-1..1) for hero parallax layers. */
export function HeroParallaxScope({ children, className = '' }: { children: ReactNode; className?: string }) {
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const x = useSpring(rawX, { stiffness: 120, damping: 22, mass: 0.6 })
  const y = useSpring(rawY, { stiffness: 120, damping: 22, mass: 0.6 })
  const reducedMotion = useReducedMotion()

  return (
    <ParallaxContext.Provider value={{ x, y }}>
      <div
        className={className}
        onPointerMove={(event) => {
          if (reducedMotion || event.pointerType !== 'mouse') return
          const rect = event.currentTarget.getBoundingClientRect()
          if (!rect.width || !rect.height) return
          rawX.set(((event.clientX - rect.left) / rect.width - 0.5) * 2)
          rawY.set(((event.clientY - rect.top) / rect.height - 0.5) * 2)
        }}
        onPointerLeave={() => {
          rawX.set(0)
          rawY.set(0)
        }}
      >
        {children}
      </div>
    </ParallaxContext.Provider>
  )
}

export type FloatProps = {
  delay?: number
  duration?: number
  depth?: number
  className?: string
  children: ReactNode
}

/** Reusable floating container with entrance stagger, gentle 3D-feel drift, and pointer parallax. */
export function Float({
  delay = 0,
  duration = 5.4,
  depth = 0.7,
  className = '',
  children,
}: FloatProps) {
  const reducedMotion = useReducedMotion()
  const parallax = useContext(ParallaxContext)
  const fallbackX = useMotionValue(0)
  const fallbackY = useMotionValue(0)

  const rangeX = depth * 22
  const rangeY = depth * 16
  const parallaxX = useTransform(parallax?.x ?? fallbackX, [-1, 1], [-rangeX, rangeX])
  const parallaxY = useTransform(parallax?.y ?? fallbackY, [-1, 1], [-rangeY, rangeY])

  return (
    <motion.div
      className={className}
      initial={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.55, delay, ease: [0.18, 1, 0.32, 1] }}
      style={reducedMotion ? undefined : { x: parallaxX, y: parallaxY }}
    >
      <motion.div
        className="float-inner"
        animate={reducedMotion ? undefined : { y: [0, -15, 0], rotate: [-3, 3, -3] }}
        transition={
          reducedMotion
            ? undefined
            : {
                duration,
                delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
      >
        {children}
      </motion.div>
    </motion.div>
  )
}
