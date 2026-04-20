import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../hooks/useAuth'
import { useCrowd } from '../hooks/useCrowd'
import { useQueues } from '../hooks/useQueue'
import { useNotifications } from '../hooks/useNotifications'
import { eventsApi } from '../api'
import { Link } from 'react-router-dom'
import { Map, List, Bell, Calendar, ArrowRight, Zap } from 'lucide-react'
import { PageLoader } from '../components/common/Spinner'
import { format } from 'date-fns'

export default function HomePage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { zones, getDensityLevel } = useCrowd()
  const { queues, myToken } = useQueues()
  const { unreadCount, notifications } = useNotifications()

  const { data: eventsData, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => eventsApi.list().then((r) => r.data),
    staleTime: 60_000,
  })

  const events   = eventsData?.events ?? []
  const liveEvent = events.find((e) => e.status === 'live') || events[0]

  // Overall venue density
  const avgDensity = zones.length
    ? zones.reduce((s, z) => s + (z.density ?? 0), 0) / zones.length
    : 0
  const densityLevel = getDensityLevel(avgDensity)

  // Highest-queue zone
  const busiestQueue = [...queues].sort((a, b) => (b.queue_length ?? 0) - (a.queue_length ?? 0))[0]

  const emergencyNotifs = notifications.filter((n) => n.type === 'emergency' && !n.read_at)

  if (isLoading && !events.length) return <PageLoader />

  return (
    <main className="page page--mobile" id="main-content">
      {/* Emergency banner */}
      {emergencyNotifs.length > 0 && (
        <div className="alert-banner danger" role="alert" aria-live="assertive" style={{ marginBottom: 24 }}>
          <span>🚨</span>
          <span style={{ flex: 1 }}>
            <strong>{emergencyNotifs[0].title}:</strong> {emergencyNotifs[0].body}
          </span>
          <Link to="/notifications" style={{ color: 'inherit', textDecoration: 'underline', fontSize: '0.8rem' }}>
            {t('common.viewAll')}
          </Link>
        </div>
      )}

      {/* Welcome header */}
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 className="page-title">
              {t('home.welcome')} 👋
            </h1>
            <p className="page-subtitle">
              {user?.name ? `Hey ${user.name} —` : ''} {t('home.subtitle')}
            </p>
          </div>
          {liveEvent && (
            <span className="badge badge-danger" style={{ fontSize: '0.8rem', padding: '6px 12px' }}>
              <span className="dot pulse" aria-hidden="true" />
              {t('home.liveEvent')}
            </span>
          )}
        </div>
      </div>

      {/* Live event card */}
      {liveEvent && (
        <div className="card" style={{ marginBottom: 24, background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(6,182,212,0.08))', borderColor: 'rgba(99,102,241,0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div className="live-indicator" style={{ marginBottom: 8 }}>
                <div className="live-dot" aria-hidden="true" /> {t('home.liveEvent')}
              </div>
              <h2 style={{ fontSize: '1.2rem', marginBottom: 4 }}>{liveEvent.name}</h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
                📅 {liveEvent.starts_at ? format(new Date(liveEvent.starts_at), 'EEE, d MMM • HH:mm') : ''}
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Link to="/crowd" className="btn btn-primary btn-sm">
                  <Map size={14} aria-hidden="true" /> {t('home.viewHeatmap')}
                </Link>
                <Link to="/schedule" className="btn btn-secondary btn-sm">
                  <Calendar size={14} aria-hidden="true" /> {t('home.viewSchedule')}
                </Link>
              </div>
            </div>
            <div style={{ fontSize: '3rem', lineHeight: 1 }} aria-hidden="true">🏟️</div>
          </div>
        </div>
      )}

      {/* Stats grid */}
      <div className="stats-grid" style={{ marginBottom: 32 }}>
        {/* Crowd status */}
        <Link to="/crowd" className="stat-card" style={{ textDecoration: 'none', display: 'block' }}>
          <div className="stat-card__icon" style={{ background: densityLevel === 'low' ? 'rgba(34,197,94,0.15)' : densityLevel === 'med' ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)' }}>
            <span aria-hidden="true">👥</span>
          </div>
          <div className="stat-card__value" style={{ color: densityLevel === 'low' ? '#4ade80' : densityLevel === 'med' ? '#fbbf24' : '#f87171' }}>
            {Math.round(avgDensity * 100)}%
          </div>
          <div className="stat-card__label">{t('home.crowdStatus')}</div>
          <div style={{ marginTop: 8 }}>
            <span className={`badge density-${densityLevel}`}>{densityLevel === 'low' ? '🟢 Low' : densityLevel === 'med' ? '🟡 Moderate' : '🔴 High'}</span>
          </div>
        </Link>

        {/* My queue token */}
        <Link to="/queues" className="stat-card" style={{ textDecoration: 'none', display: 'block' }}>
          <div className="stat-card__icon" style={{ background: 'rgba(99,102,241,0.15)' }}>
            <span aria-hidden="true">🎫</span>
          </div>
          {myToken ? (
            <>
              <div className="stat-card__value" style={{ color: 'var(--color-primary-h)' }}>
                #{String(myToken.token_number).padStart(3, '0')}
              </div>
              <div className="stat-card__label">{t('queues.myToken')}</div>
              <div style={{ marginTop: 8, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Position: {myToken.position} • Wait: ~{myToken.estimated_wait} min
              </div>
            </>
          ) : (
            <>
              <div className="stat-card__value" style={{ color: 'var(--text-muted)' }}>—</div>
              <div className="stat-card__label">{t('queues.joinQueue')}</div>
              <div style={{ marginTop: 8 }}>
                <span className="badge badge-muted">No active token</span>
              </div>
            </>
          )}
        </Link>

        {/* Notifications */}
        <Link to="/notifications" className="stat-card" style={{ textDecoration: 'none', display: 'block' }}>
          <div className="stat-card__icon" style={{ background: 'rgba(56,189,248,0.15)' }}>
            <span aria-hidden="true">🔔</span>
          </div>
          <div className="stat-card__value" style={{ color: 'var(--color-info)' }}>{unreadCount}</div>
          <div className="stat-card__label">{t('nav.notifications')}</div>
          {unreadCount > 0 && (
            <div style={{ marginTop: 8 }}>
              <span className="badge badge-info">Unread</span>
            </div>
          )}
        </Link>

        {/* Busiest queue */}
        <Link to="/queues" className="stat-card" style={{ textDecoration: 'none', display: 'block' }}>
          <div className="stat-card__icon" style={{ background: 'rgba(245,158,11,0.15)' }}>
            <span aria-hidden="true">⏱️</span>
          </div>
          <div className="stat-card__value" style={{ color: 'var(--color-accent)' }}>
            {busiestQueue?.estimated_wait ?? 0} <span style={{ fontSize: '1rem', fontWeight: 500 }}>min</span>
          </div>
          <div className="stat-card__label">Longest Wait</div>
          {busiestQueue && (
            <div style={{ marginTop: 8, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {busiestQueue.zone_name}
            </div>
          )}
        </Link>
      </div>

      {/* Quick actions */}
      <div>
        <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12, color: 'var(--text-secondary)' }}>Quick Actions</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            { to: '/crowd',    icon: '🗺️', title: 'View Crowd Heatmap',      sub: 'See live density across all zones' },
            { to: '/queues',   icon: '🎟️', title: 'Join a Queue',            sub: 'Skip the line with a digital token' },
            { to: '/schedule', icon: '📅', title: 'Event Schedule',          sub: 'Full timeline with reminders' },
            { to: '/notifications', icon: '📢', title: 'Announcements',      sub: `${unreadCount} unread notifications` },
          ].map(({ to, icon, title, sub }) => (
            <Link
              key={to}
              to={to}
              className="route-card"
              aria-label={title}
            >
              <div className="route-card__icon" aria-hidden="true">{icon}</div>
              <div className="route-card__info">
                <div className="route-card__name">{title}</div>
                <div className="route-card__meta">
                  <span className="route-card__meta-item">{sub}</span>
                </div>
              </div>
              <ArrowRight size={16} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
