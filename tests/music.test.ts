import { expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { catalog, scenes, pick, pool } from '../src/audio/playlist'
import { factories } from '../src/slides'
it('maps every slide to a mood and cycles through different local hooks', () => {
  expect(Object.keys(scenes).sort()).toEqual(Object.keys(factories).sort())
  for (const lang of ['English', 'Hindi'] as const) {
    let recent: string[] = []
    for (const id of [
      ...Object.keys(factories),
      ...Object.keys(factories).reverse(),
      ...Array<string>(9).fill('midnight'),
    ]) {
      const available = pool(id, lang)
      const track = pick(available, recent)
      expect(track.lang ?? lang).toBe(lang)
      expect(recent).not.toContain(track.id)
      recent = [track.id, ...recent.slice(0, 2)]
    }
  }
})
it('uses the preferred drop, meme, suspense or local vocal cue for each scene', () => {
  expect(pool('cover', 'English')[0].title).toBe('Unity')
  expect(pool('rain', 'Hindi')[0].title).toBe('Monkeys Spinning Monkeys')
  expect(pool('casefile', 'English')[0].title).toBe('Sneaky Snitch')
  expect(pool('midnight', 'English')[0].title).toBe('Dropping Out of School')
  expect(pool('midnight', 'Hindi')[0].title).toBe('Binbataye')
  const unavailable = new Set(['unity'])
  expect(pick(pool('cover', 'English'), [], unavailable).id).not.toBe('unity')
})
it('ships the complete fixed clip bank and credits', () => {
  const credits = readFileSync('public/MUSIC.txt', 'utf8')
  for (const t of catalog) {
    expect(readFileSync('public' + t.file).length).toBeGreaterThan(100000)
    expect(credits).toContain(t.title)
  }
})
