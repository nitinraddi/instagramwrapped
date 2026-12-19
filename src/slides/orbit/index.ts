import type { Factory } from '../model'
const slide: Factory = ({ data, peak, busiest, date }) =>
  data.total && {
    title: 'Activity orbit',
    headline: 'Your golden hour',
    value: (peak % 12 || 12) + (peak < 12 ? ' AM' : ' PM'),
    detail: data.hours[peak].toLocaleString() + ' actions during this hour',
    more: data.hours.map((v, i) => [(i % 12 || 12) + (i < 12 ? ' AM' : ' PM'), v]),
    series: data.hours,
    rows: [
      ['Busiest day', date(busiest[0])],
      [data.zone, busiest[1] + ' actions'],
    ],
  }
export default slide
