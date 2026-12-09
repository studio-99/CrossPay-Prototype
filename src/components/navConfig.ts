export type NavIconName =
  | 'home'
  | 'how'
  | 'features'
  | 'security'
  | 'track'
  | 'dashboard'
  | 'send'
  | 'transactions'
  | 'recipients'

export type NavLinkConfig = {
  id: string
  label: string
  path: string
  authRequired: boolean
  icon?: NavIconName
  comingSoon?: boolean
}

/**
 * Single source of truth for top-level navigation.
 * Add a new page in one line; items with `comingSoon: true` stay hidden until ready.
 */
export const navLinks: NavLinkConfig[] = [
  // Logged-out navigation
  { id: 'home', label: 'Home', path: '/', authRequired: false, icon: 'home' },
  { id: 'how-it-works', label: 'How it works', path: '/#how-it-works', authRequired: false, icon: 'how' },
  { id: 'features', label: 'Features', path: '/features', authRequired: false, icon: 'features', comingSoon: true },
  { id: 'security', label: 'Security', path: '/security', authRequired: false, icon: 'security', comingSoon: true },
  { id: 'track-payment', label: 'Track payment', path: '/track', authRequired: false, icon: 'track', comingSoon: true },

  // Logged-in navigation
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard', authRequired: true, icon: 'dashboard' },
  { id: 'send', label: 'Send', path: '/send', authRequired: true, icon: 'send' },
  { id: 'transactions', label: 'Transactions', path: '/activity', authRequired: true, icon: 'transactions' },
  { id: 'recipients', label: 'Recipients', path: '/recipients', authRequired: true, icon: 'recipients', comingSoon: true },
]

export function getVisibleNavLinks(authenticated: boolean): NavLinkConfig[] {
  return navLinks.filter((item) => item.authRequired === authenticated && !item.comingSoon)
}
