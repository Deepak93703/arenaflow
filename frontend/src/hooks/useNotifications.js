import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { notificationsApi } from '../api'
import { useNotifStore } from '../store'
import { useEffect } from 'react'
import toast from 'react-hot-toast'

export function useNotifications() {
  const qc = useQueryClient()
  const { setNotifications, markRead, markAllRead, unreadCount, notifications } = useNotifStore()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.list().then((r) => r.data),
    refetchInterval: 10000,
  })

  useEffect(() => {
    if (data?.notifications) setNotifications(data.notifications)
  }, [data, setNotifications])

  const readMutation = useMutation({
    mutationFn: (id) => notificationsApi.markRead(id),
    onSuccess: (_, id) => markRead(id),
  })

  const readAllMutation = useMutation({
    mutationFn: () => notificationsApi.markAll(),
    onSuccess: () => {
      markAllRead()
      toast.success('All notifications marked as read')
      qc.invalidateQueries(['notifications'])
    },
  })

  return {
    notifications,
    unreadCount,
    isLoading,
    refetch,
    markAsRead: (id) => readMutation.mutate(id),
    markAllAsRead: () => readAllMutation.mutate(),
  }
}
