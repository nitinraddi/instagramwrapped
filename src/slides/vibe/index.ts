import type { Factory } from '../model'
import type { Counts } from '../../parser/schema'
function label(types: Counts, hour: number) {
  const n = Math.max(types.watch || 0, types.dm || 0, types.like || 0)
  return hour < 5
    ? 'Midnight Muse'
    : n && n === types.dm
      ? 'DM Diplomat'
      : n && n === types.watch
        ? 'Reel Philosopher'
        : n && n === types.like
          ? 'Hype Machine'
          : 'The Explorer'
}
const slide: Factory = ({ data, peak, age, pct }) => {
  if (!data.total) return
  const value = label(data.types, peak)
  const days = Object.values(data.daily)
  const match = days.filter((d) => {
    const hours = data.hours.map((_, i) => d['h' + i] || 0)
    return label(d, hours.indexOf(Math.max(...hours))) === value
  })
  return {
    title: 'Your vibe',
    headline: 'Your 2026 alter ego',
    art: 'card',
    value,
    detail: 'Instagram age · ' + age + ' (just for fun)',
    rows: [
      ['Active hours', data.hours.filter(Boolean).length],
      ['Peak hour share', pct(data.hours[peak], data.total)],
      ['Days with this vibe', pct(match.length, days.length)],
    ],
    note: 'Playful only. A peak before 5 AM wins, otherwise your strongest of DMs, video views and likes determines your vibe. Age is twice log₂(actions + 1), rounded up and capped at 99. Rarity is measured within your active days only.',
  }
}
export default slide
