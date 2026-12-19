import type { Factory } from '../model'
const slide: Factory = ({ dm, top, name }) => {
  const p = top(
    dm.filter((p) => p.dm >= 20 && p.night && p.in.dm && p.out.dm),
    (c) => c.radar,
  )[0]
  return (
    p && {
      title: 'Situationship radar',
      headline: 'After-hours regulars',
      value: name(p.name),
      detail: p.radar + ' / 100 · a playful chat pattern',
      series: [
        Math.min(1, p.dm / 200),
        Math.min(1, p.night / 20),
        Math.exp(-p.reply / 60000),
        Math.min(1, (p.storyDM + p.in.story + p.out.story) / 10),
        Math.exp(-p.theirReply / 60000),
      ],
      note: '30 points for volume (200 messages), 25 for late nights (20 messages), 25 for fastest replies in both directions with a one-minute exponential scale, 20 for story signals (10). Story DMs count in both. No relationship status inferred.',
    }
  )
}
export default slide
