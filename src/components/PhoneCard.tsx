import { motion, useReducedMotion } from 'framer-motion'

/**
 * Hero centerpiece phone mockup showing a live-looping transfer from Sender to Receiver,
 * followed by a green confirmation tick and a 2-second pause.
 */
export function PhoneCard() {
  const reducedMotion = useReducedMotion()

  // Total cycle: 4.5s -> 0..0.44 travel (2.0s), 0.44..0.56 tick appears, 0.56..1.0 hold (~2.0s pause)
  const times = [0, 0.44, 0.52, 0.94, 1]

  return (
    <div className="hero-phone" aria-hidden="true">
      <div className="hero-phone-bezel">
        <div className="hero-phone-notch" />
        <div className="hero-phone-screen">
          <div className="hero-phone-top">
            <span className="hero-phone-brand">CrossPay</span>
            <span className="hero-phone-pill">Demo</span>
          </div>

          <div className="hero-phone-amount">
            <small>Transfer</small>
            <strong>$59.80</strong>
          </div>

          <div className="hero-phone-route">
            <div className="hero-phone-endpoints">
              <span>Sender</span>
              <span>Receiver</span>
            </div>

            <div className="hero-phone-arc-wrap">
              <svg
                className="hero-phone-arc"
                viewBox="0 0 180 56"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M 18 44 Q 90 2 162 44"
                  stroke="rgba(40, 91, 214, 0.22)"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  strokeLinecap="round"
                />
                <path
                  d="M 18 44 Q 90 2 162 44"
                  stroke="#285bd6"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.55"
                />
                <circle cx="18" cy="44" r="4" fill="#7f9fb7" />
                <circle cx="162" cy="44" r="4" fill="#347956" />
              </svg>

              <motion.div
                className="hero-phone-coin-dot"
                animate={
                  reducedMotion
                    ? { opacity: 0 }
                    : {
                        x: [0, 72, 144, 144, 0],
                        y: [0, -21, 0, 0, 0],
                        scale: [0.9, 1.15, 0.9, 0.4, 0.9],
                        opacity: [1, 1, 0, 0, 0],
                      }
                }
                transition={
                  reducedMotion
                    ? undefined
                    : {
                        duration: 4.5,
                        times,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }
                }
              />
            </div>
          </div>

          <div className="hero-phone-status">
            <motion.div
              className="hero-phone-tick"
              animate={
                reducedMotion
                  ? { scale: 1, opacity: 1 }
                  : {
                      scale: [0.6, 0.6, 1.08, 1, 0.6],
                      opacity: [0.25, 0.25, 1, 1, 0.25],
                    }
              }
              transition={
                reducedMotion
                  ? undefined
                  : {
                      duration: 4.5,
                      times,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }
              }
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3.5 8.5 6.5 11.5 12.5 4.5"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>
            <div className="hero-phone-status-copy">
              <strong>Payment sent</strong>
              <small>Testnet transfer preview</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
