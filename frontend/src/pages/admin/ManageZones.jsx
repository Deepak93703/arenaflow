import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../../api'
import { PageLoader } from '../../components/common/Spinner'
import toast from 'react-hot-toast'
import { MapPin, SlidersHorizontal, RefreshCw } from 'lucide-react'

export default function ManageZones() {
  const qc = useQueryClient()
  const [updating, setUpdating] = useState(null)

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['admin-zones'],
    queryFn: () => adminApi.zones().then((r) => r.data),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, density }) => adminApi.updateCrowd(id, { density }),
    onSuccess: () => {
      toast.success('Zone density updated manually')
      qc.invalidateQueries(['admin-zones'])
      qc.invalidateQueries(['admin-dashboard'])
      qc.invalidateQueries(['crowd-heatmap'])
      setUpdating(null)
    },
    onError: () => toast.error('Failed to update density'),
  })

  if (isLoading) return <PageLoader />

  const zones = data?.zones ?? []

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ padding: 12, background: 'rgba(6,182,212,0.15)', color: 'var(--color-secondary)', borderRadius: 'var(--r-lg)' }}>
            <MapPin size={24} aria-hidden="true" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 4 }}>Manage Zones</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Override simulation and manually update crowd densities</p>
          </div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={refetch} disabled={isRefetching}>
          <RefreshCw size={14} className={isRefetching ? 'spin' : ''} /> Refresh
        </button>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
        {zones.map((zone) => {
          const isUpdating = updating === zone.id
          return (
            <div key={zone.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{zone.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                    {zone.type} • Cap: {zone.capacity}
                  </div>
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: zone.density > 0.7 ? 'var(--color-danger)' : zone.density > 0.4 ? 'var(--color-warning)' : 'var(--color-success)' }}>
                  {Math.round(zone.density * 100)}%
                </div>
              </div>

              {isUpdating ? (
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="range" min="0" max="100"
                    defaultValue={Math.round(zone.density * 100)}
                    id={`slider-${zone.id}`}
                    style={{ flex: 1 }}
                  />
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      const val = document.getElementById(`slider-${zone.id}`).value / 100
                      updateMutation.mutate({ id: zone.id, density: val })
                    }}
                    disabled={updateMutation.isPending}
                  >
                    Save
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setUpdating(null)}>Cancel</button>
                </div>
              ) : (
                <button
                  className="btn btn-secondary btn-sm w-full"
                  onClick={() => setUpdating(zone.id)}
                >
                  <SlidersHorizontal size={14} /> Override Density
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
