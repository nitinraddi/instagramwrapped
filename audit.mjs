import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 4201 } })
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'chrome' })
try {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } })
  const p = await context.newPage()
  await p.goto(server.resolvedUrls.local[0])
  for (const route of ['home', 'demo']) {
    if (route === 'demo') {
      await p.getByText('Try demo').click()
      await p.getByLabel('Pause', { exact: true }).click()
    }
    await p.waitForTimeout(900)
    await p.screenshot({ path: '.preview-' + route + '.png' })
    const r = await new AxeBuilder({ page: p })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    console.log(
      route,
      JSON.stringify(r.violations.map((x) => [x.id, x.nodes.slice(0, 3).map((y) => y.target)])),
    )
  }
  console.log(
    await p.evaluate(() => performance.getEntriesByType('paint').map((x) => [x.name, x.startTime])),
  )
} finally {
  await browser.close()
  server.httpServer.close()
}
