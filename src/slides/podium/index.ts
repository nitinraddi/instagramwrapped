import type { Factory } from '../model'
const slide: Factory = ({ people, rows, say }) => {
  const v = rows(people, (p) => p.out.like)
  return (
    v.length && {
      title: 'Top accounts',
      headline: say(
        'Your favorites.',
        'You liked what you saw.',
        'Double tap addiction.',
        'Your thumb needs help.',
      ),
      value: v[0][0],
      detail: 'Accounts you liked most',
      rows: v,
    }
  )
}
export default slide
