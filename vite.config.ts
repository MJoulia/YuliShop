import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    sourcemap: true, // Enable source maps for production
  },
  server: {
    port: 5173,
    open: true,
    sourcemap: true // Enable inline source maps for dev
  }
})