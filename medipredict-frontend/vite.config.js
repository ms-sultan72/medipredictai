import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Recharts makes the single app bundle ~770 kB (~230 kB gzipped), above
    // Vite's default 500 kB warning. That is fine for this project.
    chunkSizeWarningLimit: 900,
  },
  test: {
    // Unit tests for the services (npm test)
    include: ['src/**/*.test.js'],
  },
})
