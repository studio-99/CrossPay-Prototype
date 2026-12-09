import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { useAuth } from '../auth/AuthContext'
import { MobileMenu } from './MobileMenu'
import { NavLinks } from './NavLinks'
import { ProfileMenu } from './ProfileMenu'
import { DemoBadge } from './DemoBadge'

export function Navbar() {
  const { authenticated } = useAuth()
  const reducedMotion = useReducedMotion()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const closeMobile = useCallback(() => {
    setMobileOpen(false)
  }, [])

  return (
    <header className={`cp-navbar${scrolled ? ' is-scrolled' : ''}${mobileOpen ? ' is-menu-open' : ''}`}>
      <div className="cp-navbar-inner">
        {/* Left: CrossPay SVG mark + bold text */}
        <Link to="/" className="cp-logo" aria-label="CrossPay home" onClick={closeMobile}>
          <svg className="cp-logo-mark" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect x="2" y="2" width="24" height="24" rx="7" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.6" />
            <path d="M9 11.5h8.5m0 0-2.5-2.5m2.5 2.5-2.5 2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M19 16.5h-8.5m0 0 2.5-2.5m-2.5 2.5 2.5 2.5" stroke="#a77735" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="cp-logo-text">
            Cross<span>Pay</span>
          </span>
          <span title="Running on the Sepolia test network. No real money."><DemoBadge label="Testnet" size="small" /></span>
        </Link>

        {/* Center: Desktop links */}
        <div className="cp-navbar-center hidden md:flex">
          <NavLinks authenticated={authenticated} />
        </div>

        {/* Right: Actions + Mobile Hamburger */}
        <div className="cp-navbar-right">
          <div className="cp-desktop-actions hidden md:flex">
            {authenticated ? (
              <ProfileMenu />
            ) : (
              <>
                <Link to="/login" className="cp-login-btn">
                  Log in
                </Link>
                <motion.div
                  whileHover={reducedMotion ? undefined : { y: -1 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                  transition={reducedMotion ? { duration: 0 } : { duration: 0.18, ease: 'easeOut' }}
                >
                  <Link to="/login" className="cp-cta-btn">
                    Get started
                  </Link>
                </motion.div>
              </>
            )}
          </div>

          <button
            type="button"
            className={`cp-hamburger md:hidden${mobileOpen ? ' is-open' : ''}`}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <span className="cp-hamburger-line" />
            <span className="cp-hamburger-line" />
            <span className="cp-hamburger-line" />
          </button>
        </div>
      </div>

      <MobileMenu open={mobileOpen} onClose={closeMobile} />
    </header>
  )
}
