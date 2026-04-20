import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  server: {
    allowedHosts: ['clear-crews-float.loca.lt', 'all'],
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost/ArenaFlow/backend/public',
        changeOrigin: true,
        secure: false,
      },
      '/sanctum': {
        target: 'http://localhost/ArenaFlow/backend/public',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          query: ['@tanstack/react-query'],
          utils: ['axios', 'date-fns', 'zustand'],
          i18n: ['i18next', 'react-i18next'],
        },
      },
    },
  },
})
