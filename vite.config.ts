import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The shared local .env lives one level above this app's project root.
export default defineConfig({
  envDir: '..',
  envPrefix: 'VITE_',
  plugins: [react()],
  server: { proxy: { '/api': 'http://127.0.0.1:8787' } },
})
