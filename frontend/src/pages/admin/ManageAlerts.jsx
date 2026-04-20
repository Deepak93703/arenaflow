import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { adminApi } from '../../api'
import { PageLoader } from '../../components/common/Spinner'
import toast from 'react-hot-toast'
import { BellRing, Send, AlertCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'

export default function ManageAlerts() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  const [loading, setLoading] = useState(false)

  const mutation = useMutation({
    mutationFn: (data) => adminApi.sendAlert(data),
    onSuccess: () => {
      toast.success(t('admin.alertSent'))
      reset()
      qc.invalidateQueries(['admin-dashboard'])
    },
    onError: (err) => toast.error(err.response?.data?.message || t('common.error')),
  })

  const onSubmit = async (data) => {
    setLoading(true)
    await mutation.mutateAsync(data)
    setLoading(false)
  }

  return (
    <div style={{ maxWidth: 640 }}>
      <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ padding: 12, background: 'rgba(245,158,11,0.15)', color: 'var(--color-warning)', borderRadius: 'var(--r-lg)' }}>
          <AlertCircle size={24} aria-hidden="true" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 4 }}>{t('admin.alerts')}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Broadcast notifications to venue attendees</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label" htmlFor="title">{t('admin.alertTitle')}</label>
            <input
              id="title" type="text"
              className={`form-input${errors.title ? ' error' : ''}`}
              {...register('title', { required: t('common.required') })}
              placeholder="e.g., Extreme Weather Warning"
            />
            {errors.title && <p className="form-error">{errors.title.message}</p>}
          </div>

          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label" htmlFor="body">{t('admin.alertBody')}</label>
            <textarea
              id="body" rows="3"
              className={`form-input${errors.body ? ' error' : ''}`}
              {...register('body', { required: t('common.required') })}
              placeholder="Provide details about the alert..."
            />
            {errors.body && <p className="form-error">{errors.body.message}</p>}
          </div>

          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="type">{t('admin.alertType')}</label>
              <select id="type" className="form-input form-select" {...register('type')}>
                <option value="info">ℹ️ Information</option>
                <option value="warning">⚠️ Warning</option>
                <option value="emergency">🚨 Emergency</option>
                <option value="announcement">📢 Announcement</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="target_role">{t('admin.targetRole')}</label>
              <select id="target_role" className="form-input form-select" {...register('target_role')}>
                <option value="all">Everyone (Attendees & Staff)</option>
                <option value="attendee">Attendees Only</option>
                <option value="staff">Staff Only</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn btn-warning w-full" disabled={loading}>
            {loading ? <span className="spinner" /> : <Send size={16} />}
            {loading ? t('admin.sending') : t('admin.sendAlert')}
          </button>
        </form>
      </div>
    </div>
  )
}
