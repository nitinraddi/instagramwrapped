import type { Factory } from '../model'
const slide: Factory = ({ data, options }) => {
  const posts = data.posts
    .slice()
    .sort((a, b) => (b.likes || 0) - (a.likes || 0) || (b.comments || 0) - (a.comments || 0))
  const p = posts[0],
    mostComments = posts.filter((p) => p.comments != null).sort((a, b) => b.comments! - a.comments!)[0]
  return (
    p && {
      headline: 'Frame this one.',
      title: 'Top post',
      value: p.likes ?? p.comments,
      detail: p.likes != null ? 'likes' : 'comments',
      art: 'card',
      tone: mostComments
        ? 'Most comments · ' +
          (options.hide ? '' : mostComments.title.slice(0, 28) + ' · ') +
          mostComments.comments
        : '',
      rows: posts
        .slice(0, 3)
        .map((x, i) => [
          options.hide ? 'Post ' + (i + 1) : x.title.slice(0, 27),
          (x.likes ?? '—') + ' ♥  ' + (x.comments ?? '—') + ' 💬',
        ]),
    }
  )
}
export default slide
