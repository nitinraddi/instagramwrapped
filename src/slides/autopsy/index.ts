import type { Factory } from '../model'
const slide: Factory = ({ data, one, name }) => {
  const v = Object.keys(data.unfollowed),
    ok = data.available.follow && data.available.follower
  const rev = Object.keys(data.followers).filter((n) => !(n in data.following))
  return (
    (v.length || (ok && (one.length || rev.length))) && {
      title: 'Unfollow autopsy',
      headline: 'Gone from the feed.',
      value: 'RIP',
      detail: v.length + ' unfollows recorded in 2026',
      rows: [
        ...v.slice(0, 2).map((n) => [name(n), 'Unfollowed'] as [string, string]),
        ...(ok
          ? ([
              [one.length + ' not following back', name(one[0]) || '—'],
              [rev.length + ' only follow you', name(rev[0]) || '—'],
            ] as [string, string][])
          : []),
      ],
      more: [
        ...v.map((n) => [name(n), 'Unfollowed'] as [string, string]),
        ...(ok
          ? [
              ...one.map((n) => [name(n), 'Not following back'] as [string, string]),
              ...rev.map((n) => [name(n), 'Only follows you'] as [string, string]),
            ]
          : []),
      ],
      note: 'Recently unfollowed accounts and current list differences, with one example per direction. List differences alone cannot establish who unfollowed.',
    }
  )
}
export default slide
