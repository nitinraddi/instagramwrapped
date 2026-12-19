import type { Factory } from '../model'
import type { Counts } from '../../parser/schema'
const sign = (m: Counts) =>
  m.group > (m.dm || 0) / 2
    ? 'Group Chat CEO'
    : m.fast
      ? 'Lightning Replier'
      : (m.search || 0) > (m.like || 0)
        ? 'The Scout'
        : 'Chief Hype Officer'
const slide: Factory = ({ groups, dm, speed, data, pct, t }) => {
  const g = groups.reduce((n, p) => n + p.out.dm, 0),
    q = dm.reduce((n, p) => n + p.quick, 0)
  if (!(g || q || t('search') || t('like'))) return
  const value = sign({ ...data.types, group: g, fast: speed()?.reply < 3000 ? 1 : 0 })
  const months = Object.values(data.monthly).filter((m) => m.dm || m.like || m.search)
  const matches = months.filter((m) => sign(m) === value).length
  return {
    title: 'Social zodiac',
    headline: 'Your social sign',
    value,
    detail: 'A playful read on your own activity',
    art: 'card',
    rows: [
      ['Group DM share', pct(g, t('dm'))],
      ['Quick replies', q],
      ['Months with this sign', pct(matches, months.length)],
    ],
    note: 'Group majority first, then a reply under three seconds, more searches than likes or otherwise the hype sign. Frequency compares only months with sent DMs, likes or searches in your export.',
  }
}
export default slide
