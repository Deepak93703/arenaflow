import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import MobileNav from './components/layout/MobileNav'
import { ProtectedRoute } from './components/common/ProtectedRoute'
import { useAuthStore } from './store'
import { useEffect, useState } from 'react'

// Pages
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Home from './pages/Home'
import CrowdMap from './pages/CrowdMap'
import Queues from './pages/Queues'
import Schedule from './pages/Schedule'
import Notifications from './pages/Notifications'

// Admin
import AdminLayout, { AdminDashboard } from './pages/admin/AdminLayout'
import ManageZones from './pages/admin/ManageZones'
import ManageAlerts from './pages/admin/ManageAlerts'

export default function App() {
  const { isAuthenticated, user, token } = useAuthStore()
  const [hydrated, setHydrated] = useState(false)

  // Ensure hydration before rendering to prevent auth flash
  useEffect(() => {
    setHydrated(true)
  }, [])

  if (!hydrated) return null

  // Ensure auth token is set on mount if available (e.g. from local storage)
  if (token) {
    localStorage.setItem('token', token)
  }

  return (
    <>
      <Navbar />
      
      <Routes>
        {/* Public auth routes */}
        <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />
        <Route path="/register" element={isAuthenticated ? <Navigate to="/" /> : <Register />} />

        {/* Protected app routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />
          <Route path="/crowd" element={<CrowdMap />} />
          <Route path="/queues" element={<Queues />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/notifications" element={<Notifications />} />
        </Route>

        {/* Admin only routes */}
        <Route element={<ProtectedRoute adminOnly={true} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="zones" element={<ManageZones />} />
            <Route path="alerts" element={<ManageAlerts />} />
            {/* simple queues fallback for admin nav */}
            <Route path="queues" element={<Navigate to="/queues" />} />
          </Route>
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>

      {isAuthenticated && <MobileNav />}
    </>
  )
}
