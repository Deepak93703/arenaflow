import { useTranslation } from 'react-i18next'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export default function StatCard({ icon, value, label, delta, deltaUp, color = 'var(--color-primary)' }) {
  const { t } = useTranslation()
  return (
    <div className="stat-card" role="region" aria-label={`${label}: ${value}`}>
      <div className="stat-card__icon" style={{ background: `${color}22` }}>
        <span style={{ fontSize: '1.4rem' }} aria-hidden="true">{icon}</span>
      </div>
      <div className="stat-card__value" style={{ color }}>{value}</div>
      <div className="stat-card__label">{label}</div>
      {delta !== undefined && (
        <div className={`stat-card__delta ${deltaUp ? 'up' : 'down'}`} aria-label={`Change: ${delta}`}>
          {deltaUp
            ? <TrendingUp size={13} aria-hidden="true" />
            : <TrendingDown size={13} aria-hidden="true" />}
          {delta}
        </div>
      )}
    </div>
  )
}
