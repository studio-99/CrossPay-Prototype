export type NavigationItem = {
  id: string
  label: string
  description: string
  to?: string
  comingSoon?: boolean
}

export type NavigationGroup = {
  label: string
  items: NavigationItem[]
}

export type NavigationEntry = {
  id: string
  label: string
  to?: string
  hideAtTablet?: boolean
  groups?: NavigationGroup[]
}

export const paymentGroups: NavigationGroup[] = [{
  label: 'PAYMENTS',
  items: [
    { id: 'send', label: 'Send', description: 'Send USDC to a recipient.', to: '/send' },
    { id: 'receive', label: 'Receive', description: 'Receive funds with CrossPay.', to: '/receive', comingSoon: true },
    { id: 'request', label: 'Payment request', description: 'Request a payment from someone.', comingSoon: true },
  ],
}]

export const automationGroups: NavigationGroup[] = [{
  label: 'PROGRAMMABLE PAYMENTS',
  items: [
    { id: 'rules', label: 'Rules', description: 'Create programmable payment rules.', comingSoon: true },
    { id: 'scheduled', label: 'Scheduled payments', description: 'Plan a payment for a future date.', comingSoon: true },
    { id: 'workflows', label: 'Workflows', description: 'Build multi-step payment flows.', comingSoon: true },
  ],
}]

export const contactGroups: NavigationGroup[] = [{
  label: 'RECIPIENTS',
  items: [
    { id: 'directory', label: 'Recipient directory', description: 'Manage people you pay.', comingSoon: true },
  ],
}]

export const moreGroups: NavigationGroup[] = [
  {
    label: 'PLATFORM',
    items: [
      { id: 'more-automations', label: 'Automations', description: 'Rules, schedules and workflows.', comingSoon: true },
      { id: 'more-contacts', label: 'Contacts', description: 'A clearer way to manage recipients.', comingSoon: true },
    ],
  },
  {
    label: 'ACCOUNT',
    items: [
      { id: 'wallets', label: 'Wallets', description: 'Manage connected wallets.', comingSoon: true },
      { id: 'settings', label: 'Settings', description: 'Account and payment preferences.', comingSoon: true },
    ],
  },
]

export const primaryNavigation: NavigationEntry[] = [
  { id: 'home', label: 'Home', to: '/' },
  { id: 'payments', label: 'Payments', groups: paymentGroups },
  { id: 'activity', label: 'Activity', to: '/activity' },
  { id: 'automations', label: 'Automations', groups: automationGroups, hideAtTablet: true },
  { id: 'contacts', label: 'Contacts', groups: contactGroups, hideAtTablet: true },
  { id: 'more', label: 'More', groups: moreGroups },
]
