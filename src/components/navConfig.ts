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
  | 'demo'

export type NavLinkConfig = {
  id: string
  label: string
  path: string
  authRequired: boolean
  status: 'live' | 'demo' | 'soon'
  icon?: NavIconName
  comingSoon?: boolean
}

/**
 * Single source of truth for top-level navigation.
 * Add a new page in one line; items with `comingSoon: true` stay hidden until ready.
 */
export const navLinks: NavLinkConfig[] = [
  // Logged-out navigation
  { id: 'home', label: 'Home', path: '/', authRequired: false, status: 'live', icon: 'home' },
  { id: 'how-it-works', label: 'How it works', path: '/#how-it-works', authRequired: false, status: 'live', icon: 'how' },
  { id: 'demo', label: 'Demo Guide', path: '/demo', authRequired: false, status: 'demo', icon: 'demo' },
  { id: 'features', label: 'Features', path: '/features', authRequired: false, status: 'live', icon: 'features', comingSoon: true },
  { id: 'security', label: 'Security', path: '/security', authRequired: false, status: 'live', icon: 'security', comingSoon: true },
  { id: 'track-payment', label: 'Track payment', path: '/track', authRequired: false, status: 'live', icon: 'track', comingSoon: true },

  // Logged-in navigation
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard', authRequired: true, status: 'live', icon: 'dashboard' },
  { id: 'send', label: 'Send', path: '/send', authRequired: true, status: 'live', icon: 'send' },
  { id: 'transactions', label: 'Transactions', path: '/activity', authRequired: true, status: 'soon', icon: 'transactions' },
  { id: 'recipients', label: 'Receive', path: '/receive', authRequired: true, status: 'soon', icon: 'recipients' },
]

export function getVisibleNavLinks(authenticated: boolean): NavLinkConfig[] {
  return navLinks.filter((item) => (item.authRequired === authenticated || item.id === 'demo') && !item.comingSoon)
}
