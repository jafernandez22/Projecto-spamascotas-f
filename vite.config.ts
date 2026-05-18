import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/admin': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/recepcion': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/groomer': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/cliente': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
