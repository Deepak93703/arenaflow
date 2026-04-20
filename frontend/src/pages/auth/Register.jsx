import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../hooks/useAuth'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, UserPlus } from 'lucide-react'

export default function RegisterPage() {
  const { t } = useTranslation()
  const { register: registerUser } = useAuth()
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [serverErr, setServerErr] = useState('')

  const { register, handleSubmit, formState: { errors } } = useForm()

  const onSubmit = async (data) => {
    setLoading(true)
    setServerErr('')
    try {
      await registerUser(data)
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
          <h1 className="auth-title">{t('auth.registerTitle')}</h1>
          <p className="auth-subtitle">{t('auth.registerSubtitle')}</p>
        </div>

        {serverErr && (
          <div className="alert-banner danger" role="alert" style={{ marginBottom: 24 }}>
            <span>⚠️</span> {serverErr}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate aria-label="Registration form">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="name">{t('auth.name')}</label>
              <input
                id="name" type="text"
                className={`form-input${errors.name ? ' error' : ''}`}
                placeholder="John Doe" autoComplete="name"
                aria-invalid={!!errors.name}
                {...register('name', { required: t('common.required'), minLength: { value: 2, message: 'Min 2 chars' } })}
              />
              {errors.name && <p className="form-error" role="alert">{errors.name.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">{t('auth.email')}</label>
              <input
                id="reg-email" type="email"
                className={`form-input${errors.email ? ' error' : ''}`}
                placeholder="you@example.com" autoComplete="email"
                aria-invalid={!!errors.email}
                {...register('email', {
                  required: t('common.required'),
                  pattern: { value: /^\S+@\S+\.\S+$/, message: t('common.invalidEmail') }
                })}
              />
              {errors.email && <p className="form-error" role="alert">{errors.email.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="phone">{t('auth.phone')} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
              <input
                id="phone" type="tel"
                className="form-input"
                placeholder="+91 98765 43210" autoComplete="tel"
                {...register('phone')}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">{t('auth.password')}</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="reg-password"
                  type={showPwd ? 'text' : 'password'}
                  className={`form-input${errors.password ? ' error' : ''}`}
                  placeholder="Min. 8 characters" autoComplete="new-password"
                  style={{ paddingRight: 48 }}
                  aria-invalid={!!errors.password}
                  {...register('password', { required: t('common.required'), minLength: { value: 8, message: 'Min 8 characters' } })}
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
              {errors.password && <p className="form-error" role="alert">{errors.password.message}</p>}
            </div>

            <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading}>
              {loading ? <span className="spinner" aria-hidden="true" /> : <UserPlus size={18} aria-hidden="true" />}
              {loading ? t('auth.creatingAccount') : t('auth.register')}
            </button>
          </div>
        </form>

        <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: 24 }}>
          {t('auth.hasAccount')}{' '}
          <Link to="/login" style={{ color: 'var(--color-primary-h)', fontWeight: 600 }}>
            {t('auth.login')}
          </Link>
        </p>
      </main>
    </div>
  )
}
