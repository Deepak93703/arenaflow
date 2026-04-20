import { useState, useRef, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../hooks/useAuth'
import { useNotifications } from '../../hooks/useNotifications'
import { useUIStore } from '../../store'
import {
  Home, Map, List, Calendar, Bell, Settings,
  LogOut, User, Globe, ChevronDown, Menu, X, Zap
} from 'lucide-react'
import NotificationBell from '../notifications/NotificationBell'
import LanguageSwitcher from '../common/LanguageSwitcher'

const LINKS = [
  { to: '/',              label: 'nav.home',          icon: Home },
  { to: '/crowd',         label: 'nav.crowd',         icon: Map },
  { to: '/queues',        label: 'nav.queues',        icon: List },
  { to: '/schedule',      label: 'nav.schedule',      icon: Calendar },
  { to: '/notifications', label: 'nav.notifications', icon: Bell },
]

export default function Navbar() {
  const { t } = useTranslation()
  const { user, isAuthenticated, logout, isAdmin } = useAuth()
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef(null)
  const location = useLocation()

  // Close profile dropdown on outside click
  useEffect(() => {
    function handler(e) {
      if (profileRef.current && !profileRef.current.contains(e.target))
        setProfileOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const navLinks = isAdmin
    ? [...LINKS, { to: '/admin', label: 'nav.admin', icon: Settings }]
    : LINKS

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      <a href="#main-content" className="skip-link">{t('common.skip', 'Skip to content')}</a>
      <div className="navbar__inner">
        {/* Logo */}
        <NavLink to="/" className="navbar__logo" aria-label="ArenaFlow home">
          <div className="logo-icon" aria-hidden="true">⚡</div>
          <span>ArenaFlow</span>
        </NavLink>

        {/* Desktop nav links */}
        {isAuthenticated && (
          <div className="navbar__links" role="menubar">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `navbar__link${isActive ? ' active' : ''}`
                }
                role="menuitem"
              >
                <Icon size={16} aria-hidden="true" />
                {t(label)}
              </NavLink>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="navbar__actions">
          <LanguageSwitcher />

          {isAuthenticated ? (
            <>
              <NotificationBell />

              {/* Profile dropdown */}
              <div style={{ position: 'relative' }} ref={profileRef}>
                <button
                  className="btn btn-ghost btn-icon"
                  onClick={() => setProfileOpen((p) => !p)}
                  aria-haspopup="true"
                  aria-expanded={profileOpen}
                  aria-label="User menu"
                >
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%',
                    background: 'linear-gradient(135deg,#6366f1,#06b6d4)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.8rem', fontWeight: 700, color: '#fff'
                  }}>
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <ChevronDown size={14} aria-hidden="true" />
                </button>

                {profileOpen && (
                  <div className="notif-dropdown" style={{ width: 200 }} role="menu">
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{user?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.email}</div>
                      {user?.role && (
                        <span className={`badge badge-${user.role === 'admin' ? 'warning' : 'primary'}`}
                          style={{ marginTop: 4 }}>
                          {user.role}
                        </span>
                      )}
                    </div>
                    <div style={{ padding: '8px' }}>
                      <button className="admin-sidebar__link" style={{ width: '100%' }}
                        onClick={() => { setProfileOpen(false); logout() }}
                        role="menuitem">
                        <LogOut size={15} aria-hidden="true" />
                        {t('nav.logout')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <NavLink to="/login" className="btn btn-primary btn-sm">
              {t('auth.login')}
            </NavLink>
          )}
        </div>
      </div>
    </nav>
  )
}
