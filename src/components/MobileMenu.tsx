import { useEffect } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useAuth } from '../auth/AuthContext'
import { getVisibleNavLinks } from './navConfig'

type MobileMenuProps = {
  open: boolean
  onClose: () => void
}

export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const { authenticated, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const reducedMotion = useReducedMotion()
  const links = getVisibleNavLinks(authenticated)

  // Close on route or hash change
  useEffect(() => {
    onClose()
  }, [location.pathname, location.hash, onClose])

  // Lock body scroll while open
  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  // Close on Escape
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  function handleMobileLink(event: React.MouseEvent<HTMLAnchorElement>, path: string) {
    onClose()
    if (!path.includes('#')) return
    const [, hashId] = path.split('#')
    if (!hashId) return
    event.preventDefault()

    const scrollTarget = () => {
      const el = document.getElementById(hashId)
      if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
    }

    if (location.pathname !== '/') {
      navigate(`/#${hashId}`)
      window.setTimeout(scrollTarget, 80)
    } else {
      window.history.replaceState(null, '', `/#${hashId}`)
      scrollTarget()
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-nav-drawer"
          className="cp-mobile-drawer md:hidden"
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.2, ease: 'easeOut' }}
        >
          <nav className="cp-mobile-nav" aria-label="Mobile">
            <ul className="cp-mobile-list">
              {links.map((item) => (
                <li key={item.id}>
                  {item.status === 'soon' ? <span
                    className="cp-mobile-link cp-mobile-link-soon"
                    aria-disabled="true"
                    title="Coming soon"
                  ><span>{item.label}</span><span className="cp-soon-badge">Soon</span></span> : <NavLink
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) => `cp-mobile-link${isActive ? ' is-active' : ''}`}
                    onClick={(event) => handleMobileLink(event, item.path)}
                  >
                    <span>{item.label}</span>
                    {item.status === 'demo' && <span className="cp-demo-dot" title="Simulated demo" aria-label="Simulated" />}
                    <span className="cp-mobile-arrow" aria-hidden="true">→</span>
                  </NavLink>}
                </li>
              ))}
            </ul>
          </nav>

          <div className="cp-mobile-actions">
            {authenticated ? (
              <>
                <Link to="/dashboard" className="cp-mobile-secondary" onClick={onClose}>
                  Profile &amp; Settings
                </Link>
                <button
                  type="button"
                  className="cp-mobile-primary"
                  onClick={() => {
                    onClose()
                    navigate('/', { replace: true })
                    logout()
                  }}
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="cp-mobile-secondary" onClick={onClose}>
                  Log in
                </Link>
                <Link to="/login" className="cp-mobile-primary" onClick={onClose}>
                  Get started
                </Link>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
