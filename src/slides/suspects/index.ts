import type { Factory } from '../model'
const slide: Factory = ({ people, rows, note }) => {
  const v = rows(people, (c) => c.visible)
  return (
    v.length && {
      title: 'Suspect board',
      headline: 'Your usual suspects',
      value: 'Suspicion level',
      detail: 'Based on interactions only.',
      tone: "Instagram doesn't share profile views.",
      rows: v,
      note: note + ' Only inbound likes, comments, story interactions and reactions count here.',
    }
  )
}
export default slide
