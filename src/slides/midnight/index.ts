import type { Factory } from '../model'
const slide: Factory = ({ dm, rows, say }) => {
  const v = rows(
    dm.filter((p) => p.sharedNights >= 2),
    (p) => p.sharedNights,
  )
  return (
    v.length && {
      title: 'Sleep thieves',
      headline: say(
        'You kept each other company.',
        '“One last thing” after midnight.',
        'Bedtime was a suggestion.',
        'Your sleep schedule filed a complaint.',
      ),
      art: 'midnight',
      hue: 222,
      value: v[0][0],
      detail: 'nights you both messaged',
      rows: v,
      note: 'Counts dates when you both sent at least one direct message between midnight and 5 AM in your chosen time zone. At least two nights are needed.',
    }
  )
}
export default slide
