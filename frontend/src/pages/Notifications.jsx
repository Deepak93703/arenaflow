import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNotifications } from '../hooks/useNotifications'
import NotificationItem from '../components/notifications/NotificationItem'
import { PageLoader } from '../components/common/Spinner'
import { CheckCheck, Filter } from 'lucide-react'

const FILTERS = ['all', 'emergency', 'warning', 'info', 'success']

export default function NotificationsPage() {
  const { t } = useTranslation()
  const { notifications, unreadCount, isLoading, markAsRead, markAllAsRead } = useNotifications()
  const [filter, setFilter] = useState('all')

  const filtered = filter === 'all' ? notifications : notifications.filter((n) => n.type === filter)

  if (isLoading && !notifications.length) return <PageLoader />

  return (
    <main className="page page--mobile" id="main-content">
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 className="page-title">{t('notifications.title')}</h1>
            <p className="page-subtitle">{t('notifications.subtitle')}</p>
          </div>
          {unreadCount > 0 && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={markAllAsRead}
              aria-label="Mark all notifications as read"
            >
              <CheckCheck size={15} aria-hidden="true" />
              {t('notifications.markAllRead')}
            </button>
          )}
        </div>
      </div>

      {/* Unread badge */}
      {unreadCount > 0 && (
        <div className="alert-banner info" role="status" style={{ marginBottom: 16 }}>
          <span>🔔</span>
          <span>You have <strong>{unreadCount}</strong> unread notification{unreadCount > 1 ? 's' : ''}</span>
        </div>
      )}

      {/* Filter chips */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }} role="group" aria-label="Filter notifications">
        {FILTERS.map((f) => (
          <button
            key={f}
            className={`chip${filter === f ? ' active' : ''}`}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
          >
            {f === 'emergency' ? '🚨' : f === 'warning' ? '⚠️' : f === 'info' ? 'ℹ️' : f === 'success' ? '✅' : '📋'}
            {' '}{f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Notification list */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">🔔</div>
            <div className="empty-state__title">{t('notifications.noNotifications')}</div>
            <p className="empty-state__desc">
              {filter !== 'all' ? 'No notifications of this type.' : 'You\'re all caught up!'}
            </p>
          </div>
        ) : (
          <div>
            {filtered.map((notif) => (
              <NotificationItem
                key={notif.id}
                notification={notif}
                onRead={markAsRead}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
