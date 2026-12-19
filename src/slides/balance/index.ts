import type { Factory } from '../model'
const slide: Factory = ({ people, top, name, note }) => {
  const eligible = people.filter((p) => p.from + p.to >= 1)
  const v = [
    top(eligible, (c) => c.to - 2 * c.from)[0],
    top(eligible, (c) => c.from - 2 * c.to)[0],
  ].filter(Boolean)
  return (
    v.length && {
      title: 'One-sided energy',
      headline: 'Who’s pulling harder?',
      value: 'You vs. them',
      detail: 'Weighted points · sent vs. received',
      rows: v.map((p) => [name(p.name), Math.round(p.to) + ' / ' + Math.round(p.from)]),
      series: v.map((p) => p.to - p.from),
      note:
        note +
        ' Shows gaps greater than two to one in recorded signals. Missing activity can skew results.',
    }
  )
}
export default slide
