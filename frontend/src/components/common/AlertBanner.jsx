import { AlertTriangle, Info, CheckCircle, XCircle, X } from 'lucide-react'

const ICONS = {
  info:    { icon: Info,          className: 'info' },
  success: { icon: CheckCircle,   className: 'success' },
  warning: { icon: AlertTriangle, className: 'warning' },
  danger:  { icon: XCircle,       className: 'danger' },
}

export default function AlertBanner({ type = 'info', message, onDismiss }) {
  const { icon: Icon, className } = ICONS[type] || ICONS.info
  return (
    <div className={`alert-banner ${className}`} role="alert" aria-live="polite">
      <Icon size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
      <span style={{ flex: 1 }}>{message}</span>
      {onDismiss && (
        <button
          onClick={onDismiss}
          aria-label="Dismiss alert"
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', padding: 0, display: 'flex' }}
        >
          <X size={16} />
        </button>
      )}
    </div>
  )
}
