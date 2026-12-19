import type { Factory } from '../model'
const slide: Factory = ({ data, busiest, date, monthNames, t, dm, top, name, pct }) => {
  const v = top(dm, (p) => p.dm)[0]
  return (
    data.total && {
      title: 'Flashback',
      headline: 'One for the archives.',
      value: monthNames[data.months.indexOf(Math.max(...data.months))],
      detail: 'your busiest month',
      rows: [
        ['Peak day', date(busiest[0])],
        ['Actions that day', busiest[1]],
        ...(v
          ? ([
              [name(v.name), v.dm + ' DMs'],
              ['You started / ended', v.starts + ' / ' + v.ends],
            ] as [string, string][])
          : []),
      ],
      art: 'film',
      note: 'Longest direct conversation by total messages. A new conversation starts after 24 hours of silence. Starts and finishes count your first and last messages.',
    }
  )
}
export default slide
