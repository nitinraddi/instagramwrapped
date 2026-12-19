import type { Factory } from '../model'
const slide: Factory = ({ people, top, name, note }) => {
  const p = top(people, (c) => c.from)[0]
  return (
    p && {
      title: 'Biggest fan',
      headline: 'And the trophy goes to…',
      value: name(p.name),
      detail: Math.round(p.from) + ' weighted points',
      rows: [
        ['Messages', p.in.dm],
        ['Likes & reactions', p.in.like + p.in.reaction],
        ['Comments & stories', p.in.comment + p.in.story],
      ],
      art: 'trophy',
      note,
    }
  )
}
export default slide
