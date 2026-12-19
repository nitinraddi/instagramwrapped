import type { Factory } from '../model'
const slide: Factory = ({ data, longest }) =>
  data.total && {
    title: 'Longest streak',
    headline: 'You kept the spark alive.',
    value: longest(data.days),
    detail: 'consecutive active days',
    series: Array.from({ length: 365 }, (_, i) => data.days[Date.UTC(2026, 0, 1) / 86400000 + i] || 0),
    rows: [['Active days', Object.keys(data.days).length]],
  }
export default slide
