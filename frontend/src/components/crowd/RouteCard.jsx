import { useTranslation } from 'react-i18next'
import { ArrowRight, Clock, Users, Star } from 'lucide-react'

const ZONE_ICONS = { seating: '🪑', food: '🍔', restroom: '🚻', entry: '🚪', field: '⚽' }

export default function RouteCard({ route, isRecommended }) {
  const { t } = useTranslation()

  return (
    <div className={`route-card${isRecommended ? ' recommended' : ''}`} role="article">
      <div className="route-card__icon" aria-hidden="true">
        {ZONE_ICONS[route.zone_type] || '📍'}
      </div>
      <div className="route-card__info">
        <div className="route-card__name">
          {isRecommended && (
            <span className="badge badge-success" style={{ marginRight: 6 }}>
              <Star size={10} aria-hidden="true" />
              {t('crowd.recommended')}
            </span>
          )}
          {route.name}
        </div>
        <div className="route-card__meta">
          <span className="route-card__meta-item">
            <Clock size={12} aria-hidden="true" />
            {route.walk_time} {t('crowd.walkTime')}
          </span>
          <span className="route-card__meta-item">
            <Users size={12} aria-hidden="true" />
            <span className={`badge density-${route.density_level}`}>
              {Math.round(route.density * 100)}%
            </span>
          </span>
        </div>
        <div className="density-bar" style={{ marginTop: 8 }} aria-hidden="true">
          <div
            className={`density-bar__fill ${route.density_level}`}
            style={{ width: `${Math.round(route.density * 100)}%` }}
          />
        </div>
      </div>
      <ArrowRight size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} aria-hidden="true" />
    </div>
  )
}

export function DensityBadge({ density }) {
  const level = density < 0.4 ? 'low' : density < 0.7 ? 'med' : 'high'
  const labels = { low: '🟢 Low', med: '🟡 Moderate', high: '🔴 High' }
  return (
    <span className={`badge density-${level}`} role="status" aria-label={`Density: ${labels[level]}`}>
      {labels[level]}
    </span>
  )
}
