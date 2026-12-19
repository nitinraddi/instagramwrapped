import type { Factory } from '../model'
const slide: Factory = ({ dm, speed, name, duration, top }) => {
  const p = speed(),
    q = speed(true),
    v = top(dm, (c) => c.quick)[0]
  return (
    (p || q) && {
      title: 'Quick draw',
      headline: 'Blink and you missed it.',
      value: duration(p?.reply ?? q.theirReply),
      detail: p ? 'Your fastest reply to ' + name(p.name) : 'Fastest reply from ' + name(q.name),
      rows: [
        [q ? 'Fastest from ' + name(q.name) : 'No return reply', q ? duration(q.theirReply) : '—'],
        [v ? 'To ' + name(v.name) : 'Under a minute', v ? v.quick + ' under 60s' : '0'],
      ],
      note: 'Shortest gap between consecutive messages from opposite people in a direct chat. Fast replies are yours in under 60 seconds.',
      art: 'timer',
    }
  )
}
export default slide
