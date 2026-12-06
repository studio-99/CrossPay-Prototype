import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { authenticated } = useAuth()
  const location = useLocation()
  return authenticated ? children : <Navigate to="/login" replace state={{ from: location }} />
}
