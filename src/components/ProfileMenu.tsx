import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useAuth } from '../auth/AuthContext'

export function ProfileMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const reducedMotion = useReducedMotion()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const initials = (user?.name ?? 'CP')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="cp-profile" ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        className="cp-profile-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? 'cp-profile-dropdown' : undefined}
        aria-label="Account menu"
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="cp-profile-avatar" aria-hidden="true">{initials}</span>
        <span className="cp-profile-name">{user?.name ?? 'Account'}</span>
        <svg className={`cp-profile-chevron${open ? ' is-open' : ''}`} viewBox="0 0 12 12" aria-hidden="true">
          <path d="m3 4.5 3 3 3-3" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="cp-profile-dropdown"
            role="menu"
            aria-label="Account options"
            className="cp-profile-dropdown"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            transition={reducedMotion ? { duration: 0 } : { duration: 0.18, ease: 'easeOut' }}
          >
            <div className="cp-profile-header">
              <strong>{user?.name ?? 'CrossPay User'}</strong>
              <small>{user?.email ?? 'Verified account'}</small>
            </div>
            <button
              type="button"
              role="menuitem"
              className="cp-profile-item"
              onClick={() => {
                setOpen(false)
                navigate('/dashboard')
              }}
            >
              Profile
            </button>
            <button
              type="button"
              role="menuitem"
              className="cp-profile-item"
              onClick={() => {
                setOpen(false)
                navigate('/dashboard')
              }}
            >
              Settings
            </button>
            <div className="cp-profile-divider" role="separator" />
            <button
              type="button"
              role="menuitem"
              className="cp-profile-item cp-profile-logout"
              onClick={() => {
                setOpen(false)
                navigate('/', { replace: true })
                logout()
              }}
            >
              Log out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
