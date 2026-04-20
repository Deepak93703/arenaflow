import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/* ── Auth store ───────────────────────────────────────────── */
export const useAuthStore = create(
  persist(
    (set) => ({
      user:  null,
      token: null,
      isAuthenticated: false,

      setAuth: (user, token) =>
        set({ user, token, isAuthenticated: true }),

      clearAuth: () =>
        set({ user: null, token: null, isAuthenticated: false }),

      updateUser: (userData) =>
        set((state) => ({ user: { ...state.user, ...userData } })),
    }),
    {
      name: 'arenaflow-auth',
      getStorage: () => localStorage,
    }
  )
)

/* ── Notification store ───────────────────────────────────── */
export const useNotifStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,

  setNotifications: (list) =>
    set({
      notifications: list,
      unreadCount: list.filter((n) => !n.read_at).length,
    }),

  addNotification: (notif) =>
    set((state) => ({
      notifications: [notif, ...state.notifications],
      unreadCount: state.unreadCount + 1,
    })),

  markRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read_at: new Date().toISOString() } : n
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    })),

  markAllRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({
        ...n,
        read_at: n.read_at || new Date().toISOString(),
      })),
      unreadCount: 0,
    })),
}))

/* ── Crowd store ──────────────────────────────────────────── */
export const useCrowdStore = create((set) => ({
  zones:       [],
  lastUpdated: null,

  setZones: (zones) => set({ zones, lastUpdated: new Date() }),

  updateZone: (zoneId, density) =>
    set((state) => ({
      zones: state.zones.map((z) =>
        z.id === zoneId ? { ...z, density } : z
      ),
      lastUpdated: new Date(),
    })),
}))

/* ── Queue store ──────────────────────────────────────────── */
export const useQueueStore = create((set) => ({
  queues:  [],
  myToken: null,

  setQueues:  (queues)  => set({ queues }),
  setMyToken: (token)   => set({ myToken: token }),
  clearToken: ()        => set({ myToken: null }),

  updateQueue: (zoneId, data) =>
    set((state) => ({
      queues: state.queues.map((q) =>
        q.zone_id === zoneId ? { ...q, ...data } : q
      ),
    })),
}))

/* ── UI store (theme / language / sidebar) ────────────────── */
export const useUIStore = create(
  persist(
    (set) => ({
      language: 'en',
      sidebarOpen: false,

      setLanguage: (lang) => set({ language: lang }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      closeSidebar:  () => set({ sidebarOpen: false }),
    }),
    { name: 'arenaflow-ui' }
  )
)
