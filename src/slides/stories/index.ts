import type { Factory } from '../model'
const slide: Factory = ({ data, r, people, top, name }) => {
  const v = r(data.storyTypes, 4),
    reply = top(people, (c) => c.storySent)[0],
    p = reply || top(people, (c) => c.out.story)[0]
  return (
    v.length && {
      title: 'Story mode',
      headline: 'More than a tap.',
      value: r(data.storyEmoji)[0]?.[0] || '💌',
      detail: p
        ? (reply ? 'Most replies · ' : 'Most interactions · ') + name(p.name)
        : 'Your story interactions',
      rows: v,
      art: 'silent',
    }
  )
}
export default slide
