import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { mockSender } from '../data/mockData'

type AuthContextValue = {
  authenticated: boolean
  user: typeof mockSender | null
  login: () => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)
const STORAGE_KEY = 'crosspay-demo-authenticated'

function readSession() {
  try { return localStorage.getItem(STORAGE_KEY) === 'true' } catch { return false }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authenticated, setAuthenticated] = useState(readSession)
  const value = useMemo<AuthContextValue>(() => ({
    authenticated,
    user: authenticated ? mockSender : null,
    login() { setAuthenticated(true); try { localStorage.setItem(STORAGE_KEY, 'true') } catch { /* session remains in memory */ } },
    logout() { setAuthenticated(false); try { localStorage.removeItem(STORAGE_KEY) } catch { /* session remains cleared in memory */ } },
  }), [authenticated])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
