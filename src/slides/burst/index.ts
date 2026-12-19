import type { Factory } from '../model'
const slide: Factory = ({ dm, rows, say }) => {
  const v = rows(
    dm.filter((p) => p.burst >= 3),
    (p) => p.burst,
  )
  return (
    v.length && {
      title: 'Notification menace',
      headline: say(
        'So much to tell you.',
        'This could’ve been one text.',
        'Your lock screen had a shift.',
        'The mute button was right there.',
      ),
      art: 'burst',
      hue: 317,
      value: v[0][0],
      detail: 'DMs in a row',
      rows: v,
      note: 'Ranks each friend’s longest run of at least three incoming messages with no reply from you. A gap over two minutes breaks the run.',
    }
  )
}
export default slide
