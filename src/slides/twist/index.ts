import type { Factory } from '../model'
const slide: Factory = ({ top, people, monthNames, name }) => {
  const p = top(people, (c) => c.spike)[0]
  return (
    p && {
      title: 'Plot twist timeline',
      headline: 'Season finale energy.',
      value: '+' + p.spike,
      detail: name(p.name) + ' · ' + monthNames[p.spikeMonth],
      series: p.months,
      art: 'twist',
      tone: 'Biggest month-to-month jump in interactions',
      note: 'Largest absolute increase from the previous month in recorded DMs, likes, comments, reactions and story interactions. Months outside your export count as empty.',
    }
  )
}
export default slide
