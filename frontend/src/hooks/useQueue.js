import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { queuesApi } from '../api'
import { useQueueStore } from '../store'
import { useEffect } from 'react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'

export function useQueues() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const { setQueues, setMyToken, clearToken } = useQueueStore()
  const queues  = useQueueStore((s) => s.queues)
  const myToken = useQueueStore((s) => s.myToken)

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['queues'],
    queryFn: () => queuesApi.list().then((r) => r.data),
    refetchInterval: 5000,
  })

  const { data: tokenData, refetch: refetchToken } = useQuery({
    queryKey: ['my-token'],
    queryFn: () => queuesApi.myToken().then((r) => r.data),
    refetchInterval: 8000,
  })

  useEffect(() => { if (data?.queues) setQueues(data.queues) }, [data, setQueues])
  useEffect(() => { if (tokenData) setMyToken(tokenData) }, [tokenData, setMyToken])

  const joinMutation = useMutation({
    mutationFn: (zoneId) => queuesApi.join(zoneId).then((r) => r.data),
    onSuccess: (data) => {
      toast.success(t('queues.joined'))
      setMyToken(data)
      qc.invalidateQueries(['queues'])
      qc.invalidateQueries(['my-token'])
    },
    onError: (err) => toast.error(err.response?.data?.message || t('common.error')),
  })

  const leaveMutation = useMutation({
    mutationFn: (id) => queuesApi.leave(id).then((r) => r.data),
    onSuccess: () => {
      toast(t('queues.left'), { icon: '👋' })
      clearToken()
      qc.invalidateQueries(['queues'])
      qc.invalidateQueries(['my-token'])
    },
    onError: (err) => toast.error(err.response?.data?.message || t('common.error')),
  })

  return {
    queues,
    myToken,
    isLoading,
    error,
    refetch,
    refetchToken,
    joinQueue:  (zoneId) => joinMutation.mutate(zoneId),
    leaveQueue: (id)     => leaveMutation.mutate(id),
    joining: joinMutation.isPending,
    leaving: leaveMutation.isPending,
  }
}
