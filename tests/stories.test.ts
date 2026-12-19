import { expect, it } from 'vitest'
import { demo } from '../src/demo'
import { compose, initial } from '../src/slides/model'
import { factories } from '../src/slides'
import { aggregate } from '../src/metrics'
const d = demo()
it('renders the full demo without empty labels or non-finite scores', () => {
  const all = compose(d, initial, factories)
  expect(all.length).toBe(35)
  for (const slide of all) {
    expect(slide.title).toBeTruthy()
    expect(JSON.stringify(slide)).not.toMatch(/undefined|NaN|Infinity/)
  }
  expect(all.find((s) => s.id === 'numbers')?.value).toBe(d.total)
  expect(all.find((s) => s.id === 'besties')?.rows.length).toBe(5)
  expect(all.find((s) => s.id === 'map')?.rows.length).toBe(40)
})
it('applies privacy and spicy settings to exported content', () => {
  const hidden = compose(d, { ...initial, hide: true, spicy: false }, factories)
  expect(JSON.stringify(hidden)).not.toMatch(/alex.rivera|mia.chen|arjun.jpg|Trip TBD|Afterparty/)
  expect(
    hidden.some((s) => ['casefile', 'words', 'suspects', 'radar', 'autopsy', 'ghost'].includes(s.id)),
  ).toBe(false)
})
it('does not invent stats for missing data', () => {
  const a = aggregate({ name: 'A', zone: 'UTC', year: 2026 })
  expect(compose(a.finish(), initial, factories).map((s) => s.id)).toEqual(['cover', 'credits'])
  a.add({ kind: 'post', time: Date.UTC(2026, 5) })
  const slides = compose(a.finish(), initial, factories)
  expect(slides.some((s) => s.id === 'trading' || s.id === 'fan' || s.id === 'quick')).toBe(false)
})
