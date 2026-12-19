import { defineConfig } from '@playwright/test'
export default defineConfig({
  testMatch: '**/*.spec.ts',
  workers: 1,
  timeout: 90000,
  use: { baseURL: 'http://127.0.0.1:5173', channel: process.env.PW_CHANNEL || 'chrome', trace: 'off' },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: true,
  },
})
