import { useTranslation } from 'react-i18next'
import { format, parseISO } from 'date-fns'
import { Bell, MapPin } from 'lucide-react'

const STATUS_META = {
  ongoing:   { cls: 'active',    badge: 'badge-success',  label: 'schedule.ongoing' },
  upcoming:  { cls: '',          badge: 'badge-primary',  label: 'schedule.upcoming' },
  completed: { cls: 'completed', badge: 'badge-muted',    label: 'schedule.completed' },
}

export default function ScheduleTimeline({ items, onReminder }) {
  const { t } = useTranslation()

  if (!items?.length) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon">📅</div>
        <div className="empty-state__title">{t('schedule.noEvents')}</div>
      </div>
    )
  }

  const getStatus = (item) => {
    const now = new Date()
    const start = parseISO(item.starts_at)
    const end   = parseISO(item.ends_at)
    if (now > end)   return 'completed'
    if (now >= start) return 'ongoing'
    return 'upcoming'
  }

  return (
    <div className="timeline" role="list" aria-label="Event schedule timeline">
      {items.map((item) => {
        const status = getStatus(item)
        const meta   = STATUS_META[status]
        return (
          <div
            key={item.id}
            className={`timeline-item ${meta.cls}`}
            role="listitem"
            aria-label={`${item.title} — ${t(meta.label)}`}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div className="timeline-item__time">
                  {format(parseISO(item.starts_at), 'HH:mm')} – {format(parseISO(item.ends_at), 'HH:mm')}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <div className="timeline-item__title">{item.title}</div>
                  <span className={`badge ${meta.badge}`}>{t(meta.label)}</span>
                </div>
                {item.description && (
                  <div className="timeline-item__desc">{item.description}</div>
                )}
                {item.zone_name && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 6, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    <MapPin size={12} aria-hidden="true" />
                    {item.zone_name}
                  </div>
                )}
              </div>
              {status === 'upcoming' && onReminder && (
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => onReminder(item)}
                  aria-label={`Set reminder for ${item.title}`}
                >
                  <Bell size={13} aria-hidden="true" />
                  {t('schedule.setReminder')}
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
