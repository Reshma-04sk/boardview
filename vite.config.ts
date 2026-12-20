import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // The lazy 3D chunk (three.js + postprocessing) is ~330 kB gzipped by design; it loads
    // behind the preloader, after the DOM has painted.
    chunkSizeWarningLimit: 1300,
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/test/setup.ts'],
  },
})
