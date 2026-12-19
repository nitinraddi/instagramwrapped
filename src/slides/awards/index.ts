import type { Factory } from '../model'
const slide: Factory = ({ dm, top, speed, name, options }) => {
  const rows: [string, string][] = []
  for (const [title, p] of [
    ['Fastest reply', speed(true)],
    ['Meme MVP', top(dm, (p) => p.in.share)[0]],
    ['Night owl buddy', top(dm, (p) => p.night)[0]],
    ['Biggest comeback', options.spicy && top(dm, (p) => p.revival)[0]],
  ] as const)
    if (p) rows.push([title, name(p.name)])
  return (
    rows.length && {
      title: 'Wrapped awards',
      headline: 'Roll out the red carpet.',
      value: '🏅',
      detail: 'The 2026 honors',
      rows,
      art: 'silent',
      note: 'Fastest incoming reply, most received shares, most midnight to 5 AM DMs and longest break followed by a reply after 30 days.',
    }
  )
}
export default slide
