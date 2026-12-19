import { test, expect } from '@playwright/test'
import { ZipReader, BlobReader, Uint8ArrayWriter } from '@zip.js/zip.js'
import { readFileSync } from 'node:fs'

test('all demo slides render at full resolution in the share archive', async ({ page }) => {
  await page.goto('/')
  await page.getByText('Try demo').click()
  await page.getByRole('button', { name: 'Export', exact: true }).click()
  const download = page.waitForEvent('download')
  await page.getByText('Save selected PNGs · ZIP').click()
  const zip = new ZipReader(new BlobReader(new Blob([readFileSync(await (await download).path())])), {
    useWebWorkers: false,
  })
  const entries = await zip.getEntries()
  expect(entries.length).toBe(35)
  for (const entry of entries) {
    if (entry.directory) throw Error('Unexpected directory')
    const bytes = Buffer.from(await entry.getData(new Uint8ArrayWriter()))
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1080, 1920])
  }
  await zip.close()
})
