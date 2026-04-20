import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../hooks/useAuth'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Zap } from 'lucide-react'

export default function LoginPage() {
  const { t } = useTranslation()
  const { login } = useAuth()
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading]  = useState(false)
  const [serverErr, setServerErr] = useState('')

  const { register, handleSubmit, formState: { errors } } = useForm()

  const onSubmit = async (data) => {
    setLoading(true)
    setServerErr('')
    try {
      await login(data)
    } catch (err) {
      setServerErr(err.response?.data?.message || t('common.error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <main className="auth-card" id="main-content">
        <div className="auth-logo">
          <div className="logo-icon" aria-hidden="true">⚡</div>
          <h1 className="auth-title">{t('auth.loginTitle')}</h1>
          <p className="auth-subtitle">{t('auth.loginSubtitle')}</p>
        </div>

        {serverErr && (
          <div className="alert-banner danger" role="alert" style={{ marginBottom: 24 }}>
            <span>⚠️</span> {serverErr}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate aria-label="Login form">
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label" htmlFor="email">{t('auth.email')}</label>
            <input
              id="email"
              type="email"
              className={`form-input${errors.email ? ' error' : ''}`}
              placeholder="you@example.com"
              autoComplete="email"
              aria-describedby={errors.email ? 'email-error' : undefined}
              aria-invalid={!!errors.email}
              {...register('email', {
                required: t('common.required'),
                pattern: { value: /^\S+@\S+\.\S+$/, message: t('common.invalidEmail') }
              })}
            />
            {errors.email && <p id="email-error" className="form-error" role="alert">{errors.email.message}</p>}
          </div>

          <div className="form-group" style={{ marginBottom: 24 }}>
            <label className="form-label" htmlFor="password">{t('auth.password')}</label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                type={showPwd ? 'text' : 'password'}
                className={`form-input${errors.password ? ' error' : ''}`}
                placeholder="••••••••"
                autoComplete="current-password"
                style={{ paddingRight: 48 }}
                aria-describedby={errors.password ? 'pwd-error' : undefined}
                aria-invalid={!!errors.password}
                {...register('password', { required: t('common.required'), minLength: { value: 6, message: 'Min 6 characters' } })}
              />
              <button
                type="button"
                onClick={() => setShowPwd((p) => !p)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                aria-label={showPwd ? 'Hide password' : 'Show password'}
              >
                {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <p id="pwd-error" className="form-error" role="alert">{errors.password.message}</p>}
          </div>

          <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading}>
            {loading ? <span className="spinner" aria-hidden="true" /> : <Zap size={18} aria-hidden="true" />}
            {loading ? t('auth.signingIn') : t('auth.login')}
          </button>
        </form>

        <div className="divider">{t('common.or', 'or')}</div>

        {/* Demo credentials hint */}
        <div style={{ background: 'var(--color-surface-2)', borderRadius: 'var(--r-lg)', padding: '12px 16px', marginBottom: 20, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <strong style={{ color: 'var(--text-secondary)' }}>Demo accounts:</strong><br />
          Attendee: <code>attendee@arena.com</code> / <code>password</code><br />
          Admin: <code>admin@arena.com</code> / <code>password</code>
        </div>

        <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          {t('auth.noAccount')}{' '}
          <Link to="/register" style={{ color: 'var(--color-primary-h)', fontWeight: 600 }}>
            {t('auth.register')}
          </Link>
        </p>
      </main>
    </div>
  )
}
