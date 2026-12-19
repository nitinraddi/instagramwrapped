import type { Factory } from '../model'
const slide: Factory = ({ people, top, name, note }) => {
  const v = top(people, (p) => p.from + p.to, 3)
  return (
    v.length && {
      title: 'Your people podium',
      headline: 'Your person of the year',
      value: name(v[0].name),
      detail: name(v[0].name),
      rows: v.map((p, i) => [name(p.name), ['Your person', 'Chaos partner', 'Co-star'][i]]),
      tone:
        'Most consistent · ' +
        (top(people, (p) => p.streak)[0] ? name(top(people, (p) => p.streak)[0].name) : '—'),
      note:
        note + ' Ranked by both directions combined. Consistency uses consecutive active chat days.',
    }
  )
}
export default slide
