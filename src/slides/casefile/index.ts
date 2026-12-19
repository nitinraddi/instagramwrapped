import type { Factory } from '../model'
const slide: Factory = ({ people, rows }) => {
  const v = rows(people, (c) => c.interest)
  return (
    v.length && {
      title: 'Case file #01',
      headline: 'Top 5 profiles you “accidentally” opened',
      value: 'Interest clues',
      detail: 'Searches and views · not profile visits',
      rows: v,
      note: 'Playful proxy only. Four points per account search, one per post or video view and one per repeat signal. Instagram does not share profile views.',
    }
  )
}
export default slide
