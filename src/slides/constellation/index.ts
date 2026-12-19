import type { Factory } from '../model'
const slide: Factory = ({ list, rows, t, name, top }) => {
  const v = rows(list, (p) => p.dm, 12)
  list
    .filter((p) => p.group)
    .forEach((p) => {
      const label = name(p.name)
      v.forEach((r) => {
        if (r[0] === label) r[0] = 'Group · ' + label
      })
    })
  return (
    v.length && {
      title: 'DM constellation',
      headline: 'The chat universe',
      value: t('dm') + t('in_dm'),
      detail: t('dm') + ' sent · ' + t('in_dm') + ' received',
      rows: v,
      more: top(list, (p) => p.dm, 40).map((p) => [
        (p.group ? 'Group · ' : 'Direct · ') + name(p.name),
        p.out.dm + ' sent · ' + p.in.dm + ' received · ' + p.night + ' late',
      ]),
    }
  )
}
export default slide
