import type { Factory } from '../model'
const slide: Factory = ({ dm, top, name, say }) => {
  const friends = top(
    dm.filter((p) => p.twin?.pairs >= 2),
    (p) => p.twin.pairs,
  )
  return (
    friends.length && {
      title: 'Emoji twins',
      headline: say(
        'Your shared language.',
        'Two phones. One brain cell.',
        'Did you share a keyboard?',
        'A whole friendship in one emoji.',
      ),
      hue: 274,
      art: 'twins',
      value: friends[0].twin.icon,
      detail: 'uses each, at minimum',
      rows: friends.map((p) => [name(p.name), p.twin.pairs]),
      icons: friends.map((p) => p.twin.icon),
      note: 'For each emoji you both used, we count the smaller of your two totals. This ranks each friend by the strongest match, with at least two uses each.',
    }
  )
}
export default slide
