import { useCallback } from 'react'
import { useAuthStore } from '../store'
import { authApi } from '../api'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export function useAuth() {
  const { user, token, isAuthenticated, setAuth, clearAuth } = useAuthStore()
  const navigate = useNavigate()

  const login = useCallback(async (credentials) => {
    const { data } = await authApi.login(credentials)
    setAuth(data.user, data.token)
    localStorage.setItem('token', data.token)
    toast.success(`Welcome, ${data.user.name}!`)
    navigate(data.user.role === 'admin' ? '/admin' : '/')
    return data
  }, [setAuth, navigate])

  const register = useCallback(async (userData) => {
    const { data } = await authApi.register(userData)
    setAuth(data.user, data.token)
    localStorage.setItem('token', data.token)
    toast.success('Account created!')
    navigate('/')
    return data
  }, [setAuth, navigate])

  const logout = useCallback(async () => {
    try { await authApi.logout() } catch (_) { /* ignore */ }
    clearAuth()
    localStorage.removeItem('token')
    navigate('/login')
    toast('Signed out', { icon: '👋' })
  }, [clearAuth, navigate])

  const isAdmin  = user?.role === 'admin'
  const isStaff  = user?.role === 'staff' || isAdmin
  const canAdmin = isAdmin

  return { user, token, isAuthenticated, login, register, logout, isAdmin, isStaff, canAdmin }
}
