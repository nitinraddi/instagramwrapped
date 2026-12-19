import type { Factory } from '../model'
const slide: Factory = ({ groups, top, name }) => {
  const v = top(groups, (c) => c.dm)
  const two = top(groups, (c) => c.two)[0]
  return (
    v.length && {
      title: 'Group chat personality',
      headline: 'Your role in the chaos',
      value: v[0].dm,
      detail: 'messages in ' + name(v[0].name),
      rows: v.map((p) => [
        name(p.name),
        p.out.dm < p.dm * 0.15
          ? 'Lurker'
          : p.voice > p.out.dm * 0.2
            ? 'Voice Notes'
            : p.out.share > p.out.dm * 0.12
              ? 'Meme Lord'
              : p.starts > p.ends
                ? 'Instigator'
                : 'Voice of Reason',
      ]),
      tone: two ? '2 AM club · ' + name(two.name) : '',
      note: 'Playful group roles in priority order. Under 15% sent, over 20% voice notes, over 12% shares, more starts than finishes or otherwise Voice of Reason. The 2 AM club has the most messages that hour.',
    }
  )
}
export default slide
