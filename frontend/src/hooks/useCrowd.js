import { useQuery } from '@tanstack/react-query'
import { crowdApi } from '../api'
import { useCrowdStore } from '../store'
import { useEffect } from 'react'

export function useCrowd() {
  const setZones = useCrowdStore((s) => s.setZones)
  const zones    = useCrowdStore((s) => s.zones)
  const lastUpdated = useCrowdStore((s) => s.lastUpdated)

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['crowd-heatmap'],
    queryFn: () => crowdApi.heatmap().then((r) => r.data),
    refetchInterval: 5000, // poll every 5 seconds
    staleTime: 4000,
  })

  useEffect(() => {
    if (data?.zones) setZones(data.zones)
  }, [data, setZones])

  const getDensityLevel = (density) => {
    if (density < 0.4) return 'low'
    if (density < 0.7) return 'med'
    return 'high'
  }

  const getDensityColor = (density) => {
    const level = getDensityLevel(density)
    return { low: '#22c55e', med: '#f59e0b', high: '#ef4444' }[level]
  }

  return { zones, isLoading, error, refetch, lastUpdated, getDensityLevel, getDensityColor }
}

export function useRoutes(zoneId) {
  return useQuery({
    queryKey: ['routes', zoneId],
    queryFn:  () => crowdApi.routes(zoneId).then((r) => r.data),
    enabled:  !!zoneId,
    staleTime: 10000,
  })
}
