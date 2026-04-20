import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Home, Map, List, Calendar, Bell } from 'lucide-react'
import { useNotifications } from '../../hooks/useNotifications'

const ITEMS = [
  { to: '/',              label: 'nav.home',          icon: Home },
  { to: '/crowd',         label: 'nav.crowd',         icon: Map },
  { to: '/queues',        label: 'nav.queues',        icon: List },
  { to: '/schedule',      label: 'nav.schedule',      icon: Calendar },
  { to: '/notifications', label: 'nav.notifications', icon: Bell },
]

export default function MobileNav() {
  const { t } = useTranslation()
  const { unreadCount } = useNotifications()

  return (
    <nav className="mobile-nav" role="navigation" aria-label="Mobile navigation">
      {ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) => `mobile-nav__item${isActive ? ' active' : ''}`}
          aria-label={t(label)}
        >
          <div style={{ position: 'relative' }}>
            <Icon size={20} aria-hidden="true" />
            {to === '/notifications' && unreadCount > 0 && (
              <span style={{
                position: 'absolute', top: -6, right: -6,
                background: 'var(--color-danger)', color: '#fff',
                borderRadius: '999px', fontSize: '0.6rem', fontWeight: 700,
                padding: '1px 4px', minWidth: 16, textAlign: 'center',
                border: '1.5px solid var(--color-bg)'
              }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </div>
          <span>{t(label)}</span>
        </NavLink>
      ))}
    </nav>
  )
}
