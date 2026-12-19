import type { Factory } from '../model'
const slide: Factory = ({ dm, top, name }) => {
  const v = top(dm, (p) => p.best)
  return (
    v.length && {
      title: 'Besties index',
      headline: 'Written in the chats.',
      value:
        v[0].night > v[0].dm / 5
          ? '3 AM Philosophers'
          : v[0].in.share + v[0].out.share > 10
            ? 'Meme Dealers'
            : 'Chaos Duo',
      detail: 'Your top chat matches · just for fun',
      rows: v.map((p) => [name(p.name), p.best + ' / 100']),
      art: 'stars',
      note: 'Balance 25, two-way fastest replies 20 (one-minute exponential scale), shared emoji 10 (4 types), shares 15 (20), midnight–5 AM messages 10 (15), active streak 20 (14 days). Each component caps at its listed points.',
    }
  )
}
export default slide
