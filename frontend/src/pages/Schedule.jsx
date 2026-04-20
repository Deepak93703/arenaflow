import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { eventsApi } from '../api'
import ScheduleTimeline from '../components/schedule/ScheduleTimeline'
import { PageLoader } from '../components/common/Spinner'
import toast from 'react-hot-toast'

export default function SchedulePage() {
  const { t } = useTranslation()
  const [selectedEventId, setSelectedEventId] = useState(null)

  const { data: eventsData, isLoading: eventsLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => eventsApi.list().then((r) => r.data),
    staleTime: 60_000,
  })

  const events = eventsData?.events ?? []
  const activeEventId = selectedEventId || events[0]?.id

  const { data: scheduleData, isLoading: schedLoading } = useQuery({
    queryKey: ['schedule', activeEventId],
    queryFn:  () => eventsApi.schedule(activeEventId).then((r) => r.data),
    enabled:  !!activeEventId,
    staleTime: 30_000,
  })

  const schedule = scheduleData?.schedule ?? []

  const handleReminder = (item) => {
    // Store reminder in localStorage (PWA notification fallback)
    const reminders = JSON.parse(localStorage.getItem('reminders') || '[]')
    if (!reminders.find((r) => r.id === item.id)) {
      reminders.push({ id: item.id, title: item.title, starts_at: item.starts_at })
      localStorage.setItem('reminders', JSON.stringify(reminders))
    }
    toast.success(`${t('schedule.reminderSet')} — ${item.title}`)
  }

  if (eventsLoading) return <PageLoader />

  return (
    <main className="page page--mobile" id="main-content">
      <div className="page-header">
        <h1 className="page-title">{t('schedule.title')}</h1>
        <p className="page-subtitle">{t('schedule.subtitle')}</p>
      </div>

      {/* Event selector */}
      {events.length > 1 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
          {events.map((event) => (
            <button
              key={event.id}
              className={`chip${activeEventId === event.id ? ' active' : ''}`}
              onClick={() => setSelectedEventId(event.id)}
              aria-pressed={activeEventId === event.id}
            >
              {event.name}
              {event.status === 'live' && (
                <span style={{ display: 'inline-block', width: 6, height: 6, background: 'var(--color-danger)', borderRadius: '50%', marginLeft: 4, animation: 'pulse 1.5s infinite' }} aria-label="Live" />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Active event info */}
      {events.find((e) => e.id === activeEventId) && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ fontSize: '2.5rem', lineHeight: 1 }} aria-hidden="true">🏟️</div>
            <div>
              <h2 style={{ fontSize: '1.1rem', marginBottom: 4 }}>
                {events.find((e) => e.id === activeEventId)?.name}
              </h2>
              <div style={{ display: 'flex', gap: 8 }}>
                <span className={`badge ${events.find((e) => e.id === activeEventId)?.status === 'live' ? 'badge-danger' : 'badge-primary'}`}>
                  {events.find((e) => e.id === activeEventId)?.status === 'live' ? '🔴 Live' : '📅 Upcoming'}
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {schedule.length} sessions
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Timeline */}
      {schedLoading ? (
        <PageLoader />
      ) : (
        <ScheduleTimeline items={schedule} onReminder={handleReminder} />
      )}
    </main>
  )
}
