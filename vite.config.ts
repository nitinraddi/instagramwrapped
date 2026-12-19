import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
export default defineConfig({
  plugins: [react(), tailwind()],
  optimizeDeps: { include: ['@zip.js/zip.js', 'd3-force', 'matter-js', 'gsap', 'framer-motion'] },
  worker: { format: 'es' },
  server: { fs: { strict: true, deny: ['**/*.zip', '**/.env*', '**/.git/**'] } },
  test: { include: ['tests/*.test.ts'] },
})
