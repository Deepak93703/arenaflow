import { useTranslation } from 'react-i18next'
import { formatDistanceToNow } from 'date-fns'

const TYPE_META = {
  emergency: { emoji: '🚨', cls: 'notif-emergency', label: 'notifications.emergency' },
  warning:   { emoji: '⚠️', cls: 'notif-warning',   label: 'notifications.warning' },
  info:      { emoji: 'ℹ️', cls: 'notif-info',       label: 'notifications.info' },
  success:   { emoji: '✅', cls: 'notif-success',    label: 'notifications.announcement' },
}

export default function NotificationItem({ notification, onRead }) {
  const { t } = useTranslation()
  const meta = TYPE_META[notification.type] || TYPE_META.info
  const isUnread = !notification.read_at

  return (
    <article
      className={`notif-item ${meta.cls}${isUnread ? ' unread' : ''}`}
      onClick={() => isUnread && onRead(notification.id)}
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') isUnread && onRead(notification.id) }}
      aria-label={`${t(meta.label)}: ${notification.title}`}
    >
      <div className="notif-item__icon" aria-hidden="true">{meta.emoji}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span className="notif-item__title">{notification.title}</span>
          <span className={`badge badge-${notification.type === 'emergency' ? 'danger' : notification.type === 'warning' ? 'warning' : 'info'}`}>
            {t(meta.label)}
          </span>
        </div>
        <div className="notif-item__body">{notification.body}</div>
        <div className="notif-item__time">
          {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
        </div>
      </div>
      {isUnread && (
        <div
          style={{ width: 10, height: 10, background: 'var(--color-primary)', borderRadius: '50%', flexShrink: 0 }}
          aria-label="Unread"
        />
      )}
    </article>
  )
}
