import { useTranslation } from 'react-i18next'
import { Clock, Users, Zap } from 'lucide-react'

const TYPE_ICONS = { food: '🍔', restroom: '🚻', entry: '🚪', exit: '🚪', seating: '🪑' }
const TYPE_LABELS = { food: 'Food Court', restroom: 'Restroom', entry: 'Entry Gate', exit: 'Exit Gate', seating: 'Seating' }

export default function QueueCard({ queue, onJoin, onLeave, isMyQueue, joining, leaving }) {
  const { t } = useTranslation()
  const densityLevel = queue.density < 0.4 ? 'low' : queue.density < 0.7 ? 'med' : 'high'

  const statusBadge = () => {
    if (queue.status === 'closed')    return <span className="badge badge-muted">🔒 {t('queues.closed')}</span>
    if (queue.density > 0.8)          return <span className="badge badge-danger">🔴 {t('queues.busy')}</span>
    if (queue.density < 0.3)          return <span className="badge badge-success">🟢 {t('queues.available')}</span>
    return <span className="badge badge-warning">🟡 Moderate</span>
  }

  return (
    <article className="queue-card" aria-label={`${queue.zone_name} queue`}>
      <div className="queue-card__header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '1.5rem' }} aria-hidden="true">{TYPE_ICONS[queue.zone_type] || '📍'}</span>
            <div>
              <div className="queue-card__name">{queue.zone_name}</div>
              <div className="queue-card__type">{TYPE_LABELS[queue.zone_type] || queue.zone_type}</div>
            </div>
          </div>
        </div>
        {statusBadge()}
      </div>

      <div className="queue-card__metrics">
        <div className="queue-metric">
          <span className="queue-metric__value">{queue.queue_length ?? 0}</span>
          <span className="queue-metric__label">{t('queues.inQueue')}</span>
        </div>
        <div className="queue-metric">
          <span className="queue-metric__value" style={{ color: 'var(--color-accent)' }}>
            {queue.estimated_wait ?? 0}
          </span>
          <span className="queue-metric__label">{t('queues.estimatedWait')} ({t('common.minutes')})</span>
        </div>
        <div className="queue-metric">
          <span className="queue-metric__value" style={{ color: 'var(--color-secondary)' }}>
            #{queue.now_serving ?? '-'}
          </span>
          <span className="queue-metric__label">{t('queues.serving')}</span>
        </div>
      </div>

      {/* Density bar */}
      <div className="density-bar" style={{ marginBottom: 16 }} aria-label={`Crowd density: ${Math.round((queue.density ?? 0) * 100)}%`}>
        <div
          className={`density-bar__fill ${densityLevel}`}
          style={{ width: `${Math.round((queue.density ?? 0) * 100)}%` }}
        />
      </div>

      {queue.status !== 'closed' && (
        isMyQueue ? (
          <button
            className="btn btn-danger w-full"
            onClick={onLeave}
            disabled={leaving}
            aria-label={`Leave queue for ${queue.zone_name}`}
          >
            {leaving ? <span className="spinner" /> : null}
            {t('queues.leaveQueue')}
          </button>
        ) : (
          <button
            className="btn btn-primary w-full"
            onClick={() => onJoin(queue.zone_id)}
            disabled={joining}
            aria-label={`Join queue for ${queue.zone_name}`}
          >
            {joining ? <span className="spinner" /> : <Zap size={15} aria-hidden="true" />}
            {t('queues.joinQueue')}
          </button>
        )
      )}
    </article>
  )
}
