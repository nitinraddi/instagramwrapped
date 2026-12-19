import type { Factory } from '../model'
const slide: Factory = ({ people, top, name }) => {
  const v = top(
    people,
    (c) =>
      c.in.dm +
      c.out.dm +
      c.in.like +
      c.out.like +
      c.out.comment +
      c.in.comment +
      c.in.story +
      c.out.story +
      c.in.reaction +
      c.out.reaction,
    40,
  )
  return (
    v.length && {
      title: 'Social circle map',
      headline: 'In your orbit',
      detail: 'Top ' + v.length + ' contacts',
      series: v.map((p) =>
        p.dm > p.in.like + p.out.like ? 0 : p.in.story + p.out.story > p.in.like + p.out.like ? 1 : 2,
      ),
      rows: v.map((p) => [
        name(p.name),
        p.dm +
          p.in.like +
          p.out.like +
          p.out.comment +
          p.in.comment +
          p.in.story +
          p.out.story +
          p.in.reaction +
          p.out.reaction,
      ]),
      note: 'Bubble size tracks recorded DMs, likes, reactions, comments and story actions. Pink favors chats, blue stories and yellow other interactions. Lines are decorative. Tap a bubble or pick a name below the map.',
    }
  )
}
export default slide
