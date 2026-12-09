import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { getVisibleNavLinks, type NavLinkConfig } from './navConfig'

type NavLinksProps = {
  authenticated: boolean
}

function isLinkActive(item: NavLinkConfig, pathname: string, hash: string) {
  if (item.path === '/') return pathname === '/' && hash !== '#how-it-works'
  if (item.path === '/#how-it-works') return pathname === '/' && hash === '#how-it-works'
  return pathname === item.path || pathname.startsWith(`${item.path}/`)
}

export function NavLinks({ authenticated }: NavLinksProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const reducedMotion = useReducedMotion()
  const links = getVisibleNavLinks(authenticated)

  const transition = reducedMotion ? { duration: 0 } : { duration: 0.2, ease: 'easeOut' as const }

  function handleSectionClick(event: React.MouseEvent<HTMLAnchorElement>, path: string) {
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
      window.setTimeout(scrollTarget, 60)
    } else {
      window.history.replaceState(null, '', `/#${hashId}`)
      scrollTarget()
    }
  }

  return (
    <nav className="cp-nav" aria-label="Main">
      <ul
        className="cp-nav-list"
        onMouseLeave={() => setHoveredId(null)}
      >
        {links.map((item) => {
          const active = isLinkActive(item, location.pathname, location.hash)
          return (
            <li
              key={item.id}
              className="cp-nav-item"
              onMouseEnter={() => setHoveredId(item.id)}
            >
              {item.status === 'soon' ? <span
                className="cp-nav-link cp-nav-link-soon"
                aria-disabled="true"
                title="Coming soon"
              >
                <span className="cp-nav-label">{item.label}</span><span className="cp-soon-badge">Soon</span>
              </span> : <NavLink
                to={item.path}
                end={item.path === '/'}
                className={() => `cp-nav-link${active ? ' is-active' : ''}`}
                onClick={(event) => handleSectionClick(event, item.path)}
              >
                {!reducedMotion && hoveredId === item.id && (
                  <motion.span
                    layoutId="cp-nav-hover-pill"
                    className="cp-nav-hover-pill"
                    transition={transition}
                    aria-hidden="true"
                  />
                )}
                {reducedMotion && hoveredId === item.id && (
                  <span className="cp-nav-hover-pill" aria-hidden="true" />
                )}
                <span className="cp-nav-label">{item.label}</span>
                {item.status === 'demo' && <span className="cp-demo-dot" title="Simulated demo" aria-label="Simulated" />}
                {active && (
                  reducedMotion ? (
                    <span className="cp-nav-active-dot" aria-hidden="true" />
                  ) : (
                    <motion.span
                      layoutId="cp-nav-active-dot"
                      className="cp-nav-active-dot"
                      transition={transition}
                      aria-hidden="true"
                    />
                  )
                )}
              </NavLink>}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
