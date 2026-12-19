import type { Factory } from '../model'
const slide: Factory = ({ dm, rows, say }) => {
  const v = rows(
    dm.filter((p) => p.longestRally >= 4),
    (p) => p.longestRally,
  )
  return (
    v.length && {
      title: 'Reply rally',
      headline: say(
        'Perfect timing.',
        'The typing dots never left.',
        'Putting the instant in IM.',
        'Were you both in the same room?',
      ),
      art: 'rally',
      hue: 162,
      value: v[0][0],
      detail: 'messages back and forth',
      rows: v,
      note: 'Longest run of at least four direct messages where the sender changed every time and every reply took at most a minute.',
    }
  )
}
export default slide
