import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQueues } from '../hooks/useQueue'
import QueueCard from '../components/queue/QueueCard'
import TokenDisplay from '../components/queue/TokenDisplay'
import { PageLoader, SkeletonCard } from '../components/common/Spinner'
import { Zap } from 'lucide-react'

export default function QueuesPage() {
  const { t } = useTranslation()
  const { queues, myToken, isLoading, joinQueue, leaveQueue, joining, leaving } = useQueues()
  const [activeTab, setActiveTab] = useState('all')

  // Only show food/restroom/entry zones as joinable
  const joinableTypes = ['food', 'restroom', 'entry', 'exit']
  const joinableQueues = queues.filter((q) => joinableTypes.includes(q.zone_type))
  const seatingQueues  = queues.filter((q) => !joinableTypes.includes(q.zone_type))

  if (isLoading && !queues.length) return <PageLoader />

  return (
    <main className="page page--mobile" id="main-content">
      <div className="page-header">
        <h1 className="page-title">{t('queues.title')}</h1>
        <p className="page-subtitle">{t('queues.subtitle')}</p>
      </div>

      {/* Tabs */}
      <div className="tabs" role="tablist" aria-label="Queue tabs">
        {[
          { id: 'all',  label: t('queues.allQueues') },
          { id: 'mine', label: t('queues.myQueue') },
        ].map(({ id, label }) => (
          <button
            key={id}
            className={`tab${activeTab === id ? ' active' : ''}`}
            onClick={() => setActiveTab(id)}
            role="tab"
            aria-selected={activeTab === id}
            aria-controls={`panel-${id}`}
            id={`tab-${id}`}
          >
            {label}
            {id === 'mine' && myToken && (
              <span className="badge badge-primary" style={{ marginLeft: 8, padding: '2px 6px', fontSize: '0.65rem' }}>
                ACTIVE
              </span>
            )}
          </button>
        ))}
      </div>

      {/* My Token tab */}
      {activeTab === 'mine' && (
        <div role="tabpanel" id="panel-mine" aria-labelledby="tab-mine">
          {myToken ? (
            <TokenDisplay
              token={myToken}
              onLeave={() => leaveQueue(myToken.id)}
              leaving={leaving}
            />
          ) : (
            <div className="empty-state">
              <div className="empty-state__icon">🎫</div>
              <div className="empty-state__title">You're not in any queue</div>
              <p className="empty-state__desc">Browse the queues tab and join a queue to get a digital token.</p>
              <button
                className="btn btn-primary"
                style={{ marginTop: 16 }}
                onClick={() => setActiveTab('all')}
              >
                <Zap size={16} aria-hidden="true" /> Browse Queues
              </button>
            </div>
          )}
        </div>
      )}

      {/* All queues tab */}
      {activeTab === 'all' && (
        <div role="tabpanel" id="panel-all" aria-labelledby="tab-all">
          {isLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
            </div>
          ) : (
            <>
              {joinableQueues.length > 0 && (
                <>
                  <h2 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
                    🍔 Food & Facilities
                  </h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16, marginBottom: 24 }}>
                    {joinableQueues.map((q) => (
                      <QueueCard
                        key={q.zone_id}
                        queue={q}
                        onJoin={joinQueue}
                        onLeave={() => leaveQueue(myToken?.id)}
                        isMyQueue={myToken?.zone_id === q.zone_id}
                        joining={joining}
                        leaving={leaving}
                      />
                    ))}
                  </div>
                </>
              )}

              {seatingQueues.length > 0 && (
                <>
                  <h2 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
                    🪑 Stadium Zones
                  </h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
                    {seatingQueues.map((q) => (
                      <QueueCard
                        key={q.zone_id}
                        queue={q}
                        onJoin={joinQueue}
                        onLeave={() => leaveQueue(myToken?.id)}
                        isMyQueue={myToken?.zone_id === q.zone_id}
                        joining={joining}
                        leaving={leaving}
                      />
                    ))}
                  </div>
                </>
              )}

              {!queues.length && (
                <div className="empty-state">
                  <div className="empty-state__icon">📋</div>
                  <div className="empty-state__title">No queues available</div>
                  <p className="empty-state__desc">Queue data will appear when an event is active.</p>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </main>
  )
}
