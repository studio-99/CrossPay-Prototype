/** Synthetic demo data only. Account identifiers are not real wallets. */
export const mockSender = {
  name: 'Aarav',
  email: 'aarav@example.com',
  smartAccount: '0xAAA...',
  balance: 250,
  currency: 'USDC',
} as const

export const mockRecipient = {
  name: 'Verified recipient',
  email: 'recipient@example.com',
  smartAccount: '0xBBB...',
  balance: 100,
  currency: 'USDC',
} as const

export const mockTransaction = {
  id: 'demo-transaction',
  sender: mockSender,
  recipient: mockRecipient,
  amount: 100,
  fee: 0.5,
  recipientReceives: 99.5,
  currency: 'USDC',
  network: 'Testnet',
  status: 'confirmed',
  transactionHash: '0x7a82...91fc',
  simulated: true,
} as const
