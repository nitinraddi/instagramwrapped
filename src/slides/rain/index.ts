import type { Factory } from '../model'
const slide: Factory = ({ data, r, say }) => {
  const v = r(data.emoji)
  return (
    v.length && {
      title: 'Emoji forecast',
      headline: say(
        'Your signature emoji.',
        'Heavy rain expected.',
        'Words were too much.',
        'Vocabulary left the chat.',
      ),
      value: v[0][0],
      detail: v[0][1] + ' times in your messages',
      rows: v,
    }
  )
}
export default slide
