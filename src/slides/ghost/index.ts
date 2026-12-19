import type { Factory } from '../model'
const slide: Factory = ({ dm, data, name, top, duration }) => {
  const gap = (p: (typeof dm)[number]) => data.latest - p.last
  const a = dm.filter((p) => gap(p) >= 86400000),
    v = top(dm, (p) => p.revival)[0]
  const rows: [string, string][] = []
  for (const [k, p] of [
    [
      'You sent last',
      top(
        a.filter((p) => !p.received),
        gap,
      )[0],
    ],
    [
      'They sent last',
      top(
        a.filter((p) => p.received),
        gap,
      )[0],
    ],
    [
      'Marked read',
      top(
        a.filter((p) => p.read && !p.received),
        gap,
      )[0],
    ],
    ['Most revived', v],
  ] as const)
    if (p)
      rows.push([
        k + ' · ' + name(p.name),
        duration(p === v && k === 'Most revived' ? p.revival : gap(p)),
      ])
  return (
    rows.length && {
      title: 'Ghost report',
      headline: 'The art of the pause.',
      value: '👻',
      detail: a.length + ' threads quiet for at least a day',
      rows,
      art: 'silent',
      note: 'Quiet time runs from the last message to the latest event in this export. A revival is a reply after 30+ days. Read status appears only for an explicit read flag. No intent inferred.',
    }
  )
}
export default slide
