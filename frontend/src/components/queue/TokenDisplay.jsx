import { useTranslation } from 'react-i18next'
import { Users, Clock, CheckCircle } from 'lucide-react'

export default function TokenDisplay({ token, onLeave, leaving }) {
  const { t } = useTranslation()
  const isNearby = token.position <= 3

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
      {isNearby && (
        <div className="alert-banner warning" role="alert" aria-live="assertive">
          <span>🔔</span>
          <span style={{ fontWeight: 600 }}>{t('queues.tokenReady')}</span>
        </div>
      )}

      <div className="token-display" role="region" aria-label="Your queue token">
        <div className="token-label">{t('queues.myToken')}</div>
        <div className="token-number" aria-label={`Token number ${token.token_number}`}>
          #{String(token.token_number).padStart(3, '0')}
        </div>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 16, marginTop: 8 }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 4 }}>Queue at</div>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{token.zone_name}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, width: '100%', maxWidth: 400 }}>
        <div className="card" style={{ textAlign: 'center', padding: '16px 12px' }}>
          <Users size={20} style={{ color: 'var(--color-primary-h)', margin: '0 auto 8px' }} aria-hidden="true" />
          <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{token.position}</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{t('queues.position')}</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '16px 12px' }}>
          <Clock size={20} style={{ color: 'var(--color-accent)', margin: '0 auto 8px' }} aria-hidden="true" />
          <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{token.estimated_wait ?? '—'}</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{t('common.minutes')}</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '16px 12px' }}>
          <CheckCircle size={20} style={{ color: 'var(--color-success)', margin: '0 auto 8px' }} aria-hidden="true" />
          <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>#{token.now_serving}</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{t('queues.serving')}</div>
        </div>
      </div>

      <button
        className="btn btn-danger"
        onClick={onLeave}
        disabled={leaving}
        aria-label="Leave current queue"
      >
        {leaving ? <span className="spinner" aria-hidden="true" /> : null}
        {t('queues.leaveQueue')}
      </button>
    </div>
  )
}
