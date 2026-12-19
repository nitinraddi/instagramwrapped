import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
const btn = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
test('demo, navigation, privacy, playback and downloads', async ({ page: p }) => {
  const errors: string[] = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto('/')
  await btn(p, 'Try demo').click()
  await btn(p, 'Pause').click()
  await expect(p.locator('.counter')).toContainText('35')
  await p.keyboard.press('ArrowRight')
  await expect(p.locator('.phone canvas')).toHaveAttribute('aria-label', 'By the numbers')
  await btn(p, 'Remove from export').click()
  await btn(p, 'Settings').click()
  await p.getByLabel('Hide names').check()
  await p.getByLabel('Show spicy slides').uncheck()
  await btn(p, 'Close dialog').click()
  await expect(p.locator('.counter')).toContainText('29')
  await btn(p, 'Go to Besties index').click()
  await expect(p.locator('.sr-only')).toContainText('Friend')
  await btn(p, 'Export').click()
  await expect(p.getByRole('dialog')).toContainText('28 of 29')
  const dl = p.waitForEvent('download')
  await btn(p, 'Save this slide · PNG').click()
  const bytes = readFileSync(await (await dl).path())
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1080, 1920])
  expect(errors).toEqual([])
})
test('small folder import, ZIP and video', async ({ page: p }) => {
  await p.goto('/')
  await p
    .locator('input[type=file]')
    .first()
    .setInputFiles({
      name: 'liked_posts.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify([{ title: 'Friend', timestamp: 1780750000 }])),
    })
  await btn(p, 'Pause').click()
  await p.locator('.counter').click()
  const choices = p.getByRole('dialog').getByRole('checkbox')
  for (let i = 2; i < (await choices.count()); i++) await choices.nth(i).uncheck()
  await btn(p, 'Close dialog').click()
  await btn(p, 'Export').click()
  const zip = p.waitForEvent('download')
  await btn(p, 'Save selected PNGs · ZIP').click()
  expect((await zip).suggestedFilename()).toMatch(/zip$/)
  const video = p.waitForEvent('download', { timeout: 80000 })
  await p.getByText(/Save story ·/).click()
  const bytes = readFileSync(await (await video).path())
  expect(bytes.length).toBeGreaterThan(50000)
  const videoSize = await p.evaluate(async (base64) => {
    const el = document.createElement('video')
    const blob = new Blob([Uint8Array.from(atob(base64), (ch) => ch.charCodeAt(0))])
    const url = URL.createObjectURL(blob)
    try {
      await new Promise((ok, fail) => {
        el.onloadedmetadata = ok
        el.onerror = fail
        el.src = url
      })
      return [el.videoWidth, el.videoHeight]
    } finally {
      URL.revokeObjectURL(url)
    }
  }, bytes.toString('base64'))
  expect(videoSize).toEqual([1080, 1920])
})
test('mobile and reduced motion', async ({ page: p }) => {
  await p.setViewportSize({ width: 390, height: 844 })
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.goto('/')
  await expect(btn(p, 'Choose folder')).toBeVisible()
  await btn(p, 'Try demo').click()
  await expect(btn(p, 'Play')).toBeVisible()
  await p.locator('.phone canvas').click({ position: { x: 245, y: 355 } })
  await expect(p.locator('.phone canvas')).toHaveAttribute('aria-label', 'By the numbers')
  await expect(p.locator('.foot')).toBeInViewport()
})
