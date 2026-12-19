import type { Factory } from '../model'
const slide: Factory = ({ data, r }) => {
  const v = r(data.ads)
  return (
    v.length && {
      title: 'Ad interests',
      headline: 'The algorithm guessed…',
      value: v[0][0],
      detail: 'Top categories in your ad data',
      rows: v,
      art: 'signal',
    }
  )
}
export default slide
