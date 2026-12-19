import type { Factory } from '../model'
const slide: Factory = ({ data, r, options }) => {
  const v = r(data.words, 9)
  return (
    !options.hide &&
    v.length && {
      title: 'Word on repeat',
      headline: 'You said it best.',
      value: v[0][0],
      detail: v[0][1] + ' appearances in your DMs',
      rows: v,
    }
  )
}
export default slide
