import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { adminApi } from '../../api'
import StatCard from '../../components/admin/StatCard'
import { PageLoader } from '../../components/common/Spinner'
import {
  LayoutDashboard, MapPin, BellRing, List, LogOut,
  Users, Clock, AlertTriangle, Activity
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

const SIDEBAR_LINKS = [
  { to: '/admin',           end: true,  icon: LayoutDashboard, label: 'admin.dashboard' },
  { to: '/admin/zones',     end: false, icon: MapPin,          label: 'admin.zones' },
  { to: '/admin/alerts',    end: false, icon: BellRing,        label: 'admin.alerts' },
  { to: '/admin/queues',    end: false, icon: List,            label: 'admin.queues' },
]

export default function AdminLayout() {
  const { t } = useTranslation()
  const { logout } = useAuth()

  return (
    <div className="admin-layout" id="main-content">
      {/* Sidebar */}
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <div style={{ padding: '8px 12px 16px', borderBottom: '1px solid var(--color-border)', marginBottom: 8 }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Admin Panel</div>
          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>ArenaFlow</div>
        </div>

        <div className="admin-sidebar__label">Navigation</div>
        {SIDEBAR_LINKS.map(({ to, end, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `admin-sidebar__link${isActive ? ' active' : ''}`}
            aria-label={t(label)}
          >
            <Icon size={17} aria-hidden="true" />
            {t(label)}
          </NavLink>
        ))}

        <div style={{ flex: 1 }} />
        <button
          className="admin-sidebar__link"
          onClick={logout}
          style={{ color: 'var(--color-danger)', marginTop: 'auto' }}
          aria-label="Logout"
        >
          <LogOut size={17} aria-hidden="true" />
          {t('nav.logout')}
        </button>
      </aside>

      {/* Content */}
      <div className="admin-content">
        <Outlet />
      </div>
    </div>
  )
}

// ─── Admin Dashboard page ────────────────────────────────────────────────────
export function AdminDashboard() {
  const { t } = useTranslation()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminApi.dashboard().then((r) => r.data),
    refetchInterval: 10_000,
  })

  if (isLoading && !data) return <PageLoader />

  const stats = data?.stats ?? {}

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 4 }}>{t('admin.dashboard')}</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Real-time venue overview</p>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: 32 }}>
        <StatCard icon="👥" value={stats.total_attendees?.toLocaleString() ?? '—'} label={t('admin.totalAttendees')} color="var(--color-primary-h)" delta={stats.delta_attendees} deltaUp />
        <StatCard icon="🎫" value={stats.active_queues ?? '—'} label={t('admin.activeQueues')} color="var(--color-secondary)" />
        <StatCard icon="⏱️" value={`${stats.avg_wait_time ?? '—'} min`} label={t('admin.avgWaitTime')} color="var(--color-accent)" />
        <StatCard icon="🚨" value={stats.crowd_alerts ?? '—'} label={t('admin.crowdAlerts')} color="var(--color-danger)" />
      </div>

      {/* Crowd overview table */}
      {data?.zones?.length > 0 && (
        <div className="card" style={{ marginBottom: 24, padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', fontWeight: 600 }}>
            Zone Status Overview
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table" aria-label="Zone status overview">
              <thead>
                <tr>
                  <th>Zone</th><th>Type</th><th>Density</th><th>Queue</th><th>Est. Wait</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.zones.map((zone) => {
                  const level = zone.density < 0.4 ? 'low' : zone.density < 0.7 ? 'med' : 'high'
                  return (
                    <tr key={zone.id}>
                      <td style={{ fontWeight: 500 }}>{zone.name}</td>
                      <td><span style={{ textTransform: 'capitalize', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{zone.type}</span></td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="density-bar" style={{ width: 60, flex: 'none' }} aria-hidden="true">
                            <div className={`density-bar__fill ${level}`} style={{ width: `${Math.round(zone.density * 100)}%` }} />
                          </div>
                          <span className={`badge density-${level}`}>{Math.round(zone.density * 100)}%</span>
                        </div>
                      </td>
                      <td>{zone.queue_length ?? 0}</td>
                      <td>{zone.estimated_wait ?? '—'} min</td>
                      <td>
                        <span className={`badge ${zone.density > 0.8 ? 'badge-danger' : zone.density > 0.5 ? 'badge-warning' : 'badge-success'}`}>
                          {zone.density > 0.8 ? '🔴 Critical' : zone.density > 0.5 ? '🟡 Moderate' : '🟢 Normal'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent alerts */}
      {data?.recent_alerts?.length > 0 && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', fontWeight: 600 }}>
            Recent Alerts
          </div>
          {data.recent_alerts.map((alert) => (
            <div key={alert.id} style={{ padding: '12px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ fontSize: '1.2rem' }}>{alert.type === 'emergency' ? '🚨' : alert.type === 'warning' ? '⚠️' : 'ℹ️'}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{alert.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{alert.body}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  {new Date(alert.created_at).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
