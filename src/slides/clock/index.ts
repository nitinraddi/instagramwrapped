import type { Factory } from '../model'
const slide: Factory = ({ data, peak, say, pct }) =>
  data.total && {
    title: 'Body clock',
    headline: say(
      'In your element.',
      'Your time to shine.',
      'So this is your schedule.',
      'The clock has receipts.',
    ),
    value:
      peak < 5 ? 'Night owl' : peak < 10 ? 'Early bird' : peak < 17 ? 'Daydreamer' : 'Sunset surfer',
    detail:
      pct(
        data.hours.slice(0, 5).reduce((a, b) => a + b),
        data.total,
      ) + ' of your activity was before 5 AM',
    series: [peak],
  }
export default slide
