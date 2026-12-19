import type { Factory } from '../model'
const slide: Factory = ({ data, name }) => {
  const v = Object.keys(data.close)
  return (
    v.length && {
      title: 'Close friends',
      headline: 'Inside the green ring.',
      hue: 135,
      value: v.length,
      detail: 'people in your close friends list',
      more: v.map((n) => [
        name(n),
        data.close[n]
          ? new Date(data.close[n]).toLocaleDateString('en-IN', { timeZone: data.zone })
          : 'In circle',
      ]),
      rows: v
        .slice(0, 5)
        .map((n) => [
          name(n),
          data.close[n] && new Date(data.close[n]).getUTCFullYear() === 2026
            ? 'Added ’26'
            : 'Close friend',
        ]),
      tone: Object.keys(data.removed).length
        ? 'Removed · ' + Object.keys(data.removed).map(name).join(', ')
        : '',
    }
  )
}
export default slide
