import type { Factory } from '../model'
const slide: Factory = ({ people, rows, note }) => {
  const v = rows(
    people.filter((p) => !p.in.comment && !p.in.dm && p.in.like + p.in.reaction >= 3),
    (p) => p.in.like + p.in.reaction,
  )
  return (
    v.length && {
      title: 'Silent admirers',
      headline: 'Loud likes. Quiet inbox.',
      value: '🤫',
      detail: '3+ likes or reactions · no DMs or comments seen',
      rows: v,
      note: 'Based only on incoming signals in this export. Missing channels may change the list.',
    }
  )
}
export default slide
