import type { Factory } from '../model'
const slide: Factory = ({ data, options }) => ({
  title: 'Your Year',
  value: options.hide ? '' : data.name,
})
export default slide
