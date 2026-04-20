import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import HeatmapCanvas from '../components/crowd/HeatmapCanvas'
import RouteCard from '../components/crowd/RouteCard'
import { useCrowd, useRoutes } from '../hooks/useCrowd'
import { PageLoader } from '../components/common/Spinner'
import { MapPin, X } from 'lucide-react'
import { DensityBadge } from '../components/crowd/RouteCard'

export default function CrowdMapPage() {
  const { t } = useTranslation()
  const { zones, isLoading, getDensityLevel } = useCrowd()
  const [selectedZone, setSelectedZone] = useState(null)
  const { data: routesData, isLoading: loadingRoutes } = useRoutes(selectedZone?.id)
  const [filter, setFilter] = useState('all')

  if (isLoading && !zones.length) return <PageLoader />

  const TYPES = ['all', 'seating', 'food', 'restroom', 'entry']

  const filtered = filter === 'all' ? zones : zones.filter((z) => z.type === filter)

  return (
    <main className="page page--mobile" id="main-content">
      <div className="page-header">
        <h1 className="page-title">{t('crowd.title')}</h1>
        <p className="page-subtitle">{t('crowd.subtitle')}</p>
      </div>

      {/* Interactive heatmap */}
      <div style={{ marginBottom: 24 }}>
        <HeatmapCanvas
          onZoneSelect={setSelectedZone}
          selectedZoneId={selectedZone?.id}
        />
      </div>

      {/* Selected zone → routes panel */}
      {selectedZone && (
        <div className="card" style={{ marginBottom: 24, borderColor: 'var(--color-primary)', boxShadow: 'var(--shadow-glow)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={18} style={{ color: 'var(--color-primary-h)' }} aria-hidden="true" />
                <h2 style={{ fontSize: '1.1rem' }}>{selectedZone.name}</h2>
              </div>
              <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                <DensityBadge density={selectedZone.density ?? 0} />
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {Math.round((selectedZone.density ?? 0) * 100)}% occupied
                </span>
              </div>
            </div>
            <button
              className="btn btn-ghost btn-icon"
              onClick={() => setSelectedZone(null)}
              aria-label="Close zone detail"
            >
              <X size={18} />
            </button>
          </div>

          <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: 12 }}>{t('crowd.routes')}</h3>
          {loadingRoutes ? (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              <span className="spinner" aria-hidden="true" /> {t('common.loading')}
            </div>
          ) : routesData?.routes?.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {routesData.routes.map((route, i) => (
                <RouteCard key={route.id} route={route} isRecommended={i === 0} />
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No route suggestions available.</p>
          )}
        </div>
      )}

      {!selectedZone && (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center', marginBottom: 24 }}>
          💡 {t('crowd.selectZone')}
        </p>
      )}

      {/* Zone list by type */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600 }}>All Zones</h2>
        </div>

        {/* Filter chips */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {TYPES.map((type) => (
            <button
              key={type}
              className={`chip${filter === type ? ' active' : ''}`}
              onClick={() => setFilter(type)}
              aria-pressed={filter === type}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
          {filtered.map((zone) => (
            <button
              key={zone.id}
              className="card"
              style={{ textAlign: 'left', cursor: 'pointer', transition: 'all 0.2s', borderColor: selectedZone?.id === zone.id ? 'var(--color-primary)' : undefined }}
              onClick={() => setSelectedZone(zone)}
              aria-label={`${zone.name}, ${Math.round((zone.density ?? 0) * 100)}% occupied`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 2 }}>{zone.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{zone.type}</div>
                </div>
                <DensityBadge density={zone.density ?? 0} />
              </div>
              <div className="density-bar" aria-hidden="true">
                <div
                  className={`density-bar__fill ${getDensityLevel(zone.density ?? 0)}`}
                  style={{ width: `${Math.round((zone.density ?? 0) * 100)}%` }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>{Math.round((zone.density ?? 0) * 100)}% full</span>
                <span>Cap: {zone.capacity?.toLocaleString()}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </main>
  )
}
