export type WalletTransactionRecord = {
  hash: `0x${string}`
  amount: string
  token: string
  sender: `0x${string}`
  recipient: string
  status: 'Pending' | 'Confirmed' | 'Failed' | 'Rejected'
  timestamp: string
  network: 'Sepolia'
  explorerUrl: string
  source?: 'backend' | 'legacy'
}

export type NewBackendTransaction = {
  hash: `0x${string}`
  senderAddress: `0x${string}`
  recipientAddress: `0x${string}`
  identifier: string
  tokenAddress: `0x${string}`
  tokenSymbol: 'USDC'
  amount: string
  chainId: number
}

const keyFor = (wallet: string) => `crosspay:transactions:${wallet.toLowerCase()}`
const changed = () => window.dispatchEvent(new Event('crosspay:transactions-changed'))

export function listTransactions(wallet: string): WalletTransactionRecord[] {
  try {
    const raw = localStorage.getItem(keyFor(wallet))
    return raw ? (JSON.parse(raw) as WalletTransactionRecord[]).map((item) => ({ ...item, source: 'legacy' })) : []
  } catch { return [] }
}

export function saveTransaction(wallet: string, record: WalletTransactionRecord) {
  const records = listTransactions(wallet).filter((item) => item.hash !== record.hash)
  localStorage.setItem(keyFor(wallet), JSON.stringify([{ ...record, source: 'legacy' }, ...records]))
  changed()
}

export function removeTransaction(wallet: string, hash: string) {
  const records = listTransactions(wallet).filter((item) => item.hash.toLowerCase() !== hash.toLowerCase())
  localStorage.setItem(keyFor(wallet), JSON.stringify(records))
  changed()
}

export async function listBackendTransactions(wallet: string): Promise<WalletTransactionRecord[]> {
  const response = await fetch(`/api/transactions?wallet=${encodeURIComponent(wallet)}`, { headers: { accept: 'application/json' } })
  if (!response.ok) throw new Error('Backend transaction history is unavailable.')
  const rows = await response.json() as WalletTransactionRecord[]
  if (!Array.isArray(rows)) throw new Error('Backend transaction history returned an invalid response.')
  return rows.map((row) => ({ ...row, source: 'backend' }))
}

export async function recordBackendTransaction(input: NewBackendTransaction): Promise<WalletTransactionRecord> {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const response = await fetch('/api/transactions/record', {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(input),
    })
    if (response.status === 425 && attempt < 3) {
      await new Promise((resolve) => window.setTimeout(resolve, 500 * (attempt + 1)))
      continue
    }
    const result = await response.json() as WalletTransactionRecord | { error?: string }
    if (!response.ok || !('hash' in result)) throw new Error('Backend could not verify and save this transaction.')
    return { ...result, source: 'backend' }
  }
  throw new Error('Backend could not verify and save this transaction.')
}
