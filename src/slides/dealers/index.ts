import type { Factory } from '../model'
const slide: Factory = ({ dm, name, top }) => {
  const sent = top(dm, (p) => p.out.share)[0],
    got = top(dm, (p) => p.in.share)[0]
  return (
    (sent || got) && {
      title: 'Reel dealers',
      headline: 'The meme exchange',
      value: '🎬',
      detail: 'Most posts and clips shared',
      rows: [
        ...(sent ? [[name(sent.name), sent.out.share + ' sent']] : []),
        ...(got ? [[name(got.name), got.in.share + ' received']] : []),
      ] as [string, string][],
      note: 'Counts attachments marked share or reels in direct chats. Shared links may include other posts.',
    }
  )
}
export default slide
