import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { mockSender } from '../data/mockData'

type AuthContextValue = {
  authenticated: boolean
  user: (Omit<typeof mockSender, 'balance'> & { balance: number }) | null
  login: () => void
  logout: () => void
  debitBalance: (transactionId: string, amount: number) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)
const STORAGE_KEY = 'crosspay-demo-authenticated'
const BALANCE_KEY = 'crosspay-demo-balance'
const APPLIED_TRANSACTIONS_KEY = 'crosspay-demo-applied-transactions'

function readSession() {
  try { return localStorage.getItem(STORAGE_KEY) === 'true' } catch { return false }
}

function readBalance() {
  try {
    const raw = localStorage.getItem(BALANCE_KEY)
    if (raw === null) return mockSender.balance
    const stored = Number(raw)
    return Number.isFinite(stored) && stored >= 0 ? stored : mockSender.balance
  } catch { return mockSender.balance }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authenticated, setAuthenticated] = useState(readSession)
  const [balance, setBalance] = useState(readBalance)
  const value = useMemo<AuthContextValue>(() => ({
    authenticated,
    user: authenticated ? { ...mockSender, balance } : null,
    login() { setAuthenticated(true); try { localStorage.setItem(STORAGE_KEY, 'true') } catch { /* session remains in memory */ } },
    logout() { setAuthenticated(false); try { localStorage.removeItem(STORAGE_KEY) } catch { /* session remains cleared in memory */ } },
    debitBalance(transactionId: string, amount: number) {
      let applied: string[] = []
      try { applied = JSON.parse(localStorage.getItem(APPLIED_TRANSACTIONS_KEY) ?? '[]') as string[] } catch { /* use in-memory fallback */ }
      if (applied.includes(transactionId)) return
      applied.push(transactionId)
      try { localStorage.setItem(APPLIED_TRANSACTIONS_KEY, JSON.stringify(applied)) } catch { /* balance still updates in memory */ }
      setBalance((current) => {
        const next = Math.max(0, current - amount)
        try { localStorage.setItem(BALANCE_KEY, String(next)) } catch { /* in-memory balance still updates */ }
        return next
      })
    },
  }), [authenticated, balance])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
