import { test, expect } from '@playwright/test'
test('automatic short hooks, mood transitions, mute and pause', async ({ page: p }) => {
  await p.addInitScript(() => {
    const status = {
      events: [] as { url: string; duration: number; offset: number }[],
      level: 0,
      active: 0,
      closed: false,
    }
    Object.assign(window, { mixProbe: status })
    const sources = new WeakMap<ArrayBuffer, string>()
    const tracks = new WeakMap<AudioBuffer, string>()
    const read = Response.prototype.arrayBuffer
    Response.prototype.arrayBuffer = async function () {
      const bytes = await read.call(this)
      sources.set(bytes, this.url)
      return bytes
    }
    const decode = BaseAudioContext.prototype.decodeAudioData
    BaseAudioContext.prototype.decodeAudioData = async function (bytes) {
      const result = await decode.call(this, bytes)
      tracks.set(result, sources.get(bytes) ?? '')
      return result
    }
    const close = AudioContext.prototype.close
    AudioContext.prototype.close = async function () {
      await close.call(this)
      status.closed = this.state === 'closed'
    }
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (when = 0, offset = 0) {
      const b = this.buffer!
      status.events.push({ url: tracks.get(b) ?? '', duration: b.duration, offset })
      status.active++
      this.addEventListener('ended', () => status.active--)
      start.call(this, when, offset)
    }
    const analyse = AnalyserNode.prototype.getByteFrequencyData
    AnalyserNode.prototype.getByteFrequencyData = function (b) {
      analyse.call(this, b)
      status.level = Math.max(...b)
    }
  })
  const probe = () =>
    p.evaluate(
      () =>
        (
          window as unknown as Window & {
            mixProbe: {
              events: { url: string; duration: number; offset: number }[]
              level: number
              active: number
              closed: boolean
            }
          }
        ).mixProbe,
    )
  const last = async () => (await probe()).events.at(-1)
  const click = (name: string) => p.getByRole('button', { name, exact: true }).click()
  await p.goto('/')
  await click('Try demo')
  await expect.poll(async () => (await probe()).level).toBeGreaterThan(10)
  expect((await last())?.url).toContain('/hooks/unity.mp3')
  await expect(
    p.getByRole('button', { name: /Soundtrack|Play music|Next song|Enable sound|Skip hook/ }),
  ).toHaveCount(0)
  await click('Go to Notification menace')
  await expect.poll(async () => (await last())?.url).toContain('/hooks/monkeys.mp3')
  await expect.poll(async () => (await probe()).active).toBe(1)
  await click('Mute')
  await click('Unmute')
  await click('Pause')
  await expect.poll(async () => (await probe()).active).toBe(0)
  await click('Play')
  await expect.poll(async () => (await last())?.offset).toBeGreaterThan(0.05)
  await click('Go to Emoji twins')
  await expect.poll(async () => (await last())?.url).toContain('/hooks/duck.mp3')
  await p.waitForTimeout(4250)
  await click('Next friend')
  await expect.poll(async () => (await last())?.url, { timeout: 5500 }).toContain('/hooks/elevator.mp3')
  expect((await probe()).events.every((e) => e.duration > 7.9 && e.duration < 8.3)).toBe(true)
  await click('Go to Sleep thieves')
  await expect.poll(async () => (await last())?.url).toContain('/hooks/school.mp3')
  const language = p.getByRole('combobox', { name: 'Music language' })
  for (const [choice, file] of [
    ['Hindi', 'binbataye'],
    ['Auto', 'school'],
  ]) {
    await click('Settings')
    await expect(language.locator('[value="Auto"]')).toHaveText('Auto · English')
    await language.selectOption(choice)
    await click('Close dialog')
    await expect.poll(async () => (await last())?.url).toContain('/hooks/' + file + '.mp3')
  }
  await click('Back to home')
  await expect.poll(async () => (await probe()).closed).toBe(true)
  await click('Settings')
  await language.selectOption('Hindi')
  await click('Close dialog')
  await click('Try demo')
  await expect.poll(async () => (await last())?.url).toContain('/hooks/jalandhar.mp3')
  await click('Settings')
  await language.selectOption('English')
  await click('Close dialog')
  await expect.poll(async () => (await last())?.url).toContain('/hooks/unity.mp3')
})
test('friend interaction changes the highlighted name and continuous artwork keeps moving', async ({
  page: p,
}) => {
  const click = (name: string) => p.getByRole('button', { name, exact: true }).click()
  await p.goto('/')
  await click('Try demo')
  await click('Go to Emoji twins')
  const canvas = p.locator('.phone canvas')
  const chosen = p.getByText(/^Selected /)
  const initial = await chosen.textContent()
  await click('Next friend')
  await expect(chosen).not.toHaveText(initial!)
  await p.waitForTimeout(1000)
  const a = await canvas.screenshot()
  await p.waitForTimeout(400)
  expect((await canvas.screenshot()).equals(a)).toBe(false)
  await click('Go to Sleep thieves')
  const quiz = p.getByRole('group', { name: 'Sleep thieves quiz' })
  await quiz.getByRole('button').first().click()
  await expect(p.getByRole('status')).toBeVisible()
  await expect(quiz).toHaveCount(0)
  await click('Go to Emoji forecast')
  await click('Toss emoji')
  await expect(canvas).toHaveAttribute('aria-label', 'Emoji forecast')
})
