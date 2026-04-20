import { useState, useRef, useEffect } from 'react'
import { Bell } from 'lucide-react'
import { useNotifications } from '../../hooks/useNotifications'
import { useTranslation } from 'react-i18next'
import { formatDistanceToNow } from 'date-fns'
import { Link } from 'react-router-dom'

const TYPE_META = {
  emergency: { emoji: '🚨', cls: 'notif-emergency' },
  warning:   { emoji: '⚠️', cls: 'notif-warning' },
  info:      { emoji: 'ℹ️', cls: 'notif-info' },
  success:   { emoji: '✅', cls: 'notif-success' },
}

export default function NotificationBell() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications()

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const recent = notifications.slice(0, 6)

  return (
    <div className="notif-bell" ref={ref}>
      <button
        className="btn btn-ghost btn-icon"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-haspopup="true"
        aria-expanded={open}
      >
        <Bell size={20} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="notif-bell__badge" aria-hidden="true">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="notif-dropdown" role="dialog" aria-label="Notifications panel">
          <div className="notif-dropdown__header">
            <span>{t('notifications.title')}</span>
            {unreadCount > 0 && (
              <button
                className="btn btn-ghost btn-sm"
                onClick={markAllAsRead}
                style={{ fontSize: '0.75rem', padding: '2px 8px' }}
              >
                {t('notifications.markAllRead')}
              </button>
            )}
          </div>

          {recent.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px 16px' }}>
              <div className="empty-state__icon">🔔</div>
              <p className="empty-state__title">{t('notifications.noNotifications')}</p>
            </div>
          ) : (
            <div>
              {recent.map((n) => {
                const meta = TYPE_META[n.type] || TYPE_META.info
                return (
                  <div
                    key={n.id}
                    className={`notif-item ${meta.cls}${!n.read_at ? ' unread' : ''}`}
                    onClick={() => { if (!n.read_at) markAsRead(n.id) }}
                    role="article"
                  >
                    <div className="notif-item__icon" aria-hidden="true">{meta.emoji}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="notif-item__title">{n.title}</div>
                      <div className="notif-item__body">{n.body}</div>
                      <div className="notif-item__time">
                        {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                      </div>
                    </div>
                    {!n.read_at && (
                      <div style={{ width: 8, height: 8, background: 'var(--color-primary)', borderRadius: '50%', flexShrink: 0 }} aria-hidden="true" />
                    )}
                  </div>
                )
              })}
              <Link
                to="/notifications"
                className="btn btn-ghost"
                style={{ width: '100%', borderRadius: 0, padding: '12px', justifyContent: 'center', fontSize: '0.8rem' }}
                onClick={() => setOpen(false)}
              >
                {t('common.viewAll')}
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
