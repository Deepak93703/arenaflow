import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../../store'

export function ProtectedRoute({ adminOnly = false }) {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (adminOnly && user?.role !== 'admin') return <Navigate to="/" replace />
  return <Outlet />
}
