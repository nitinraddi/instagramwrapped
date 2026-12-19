import type { Factory } from '../model'
const slide: Factory = ({ t, r, data }) =>
  t('search') && {
    title: 'Search history',
    headline: 'On your mind',
    value: t('search'),
    detail: r(data.themes)
      .map((x) => x.join(' '))
      .join(' · '),
    rows: r(data.searches, 5, true),
    art: 'lens',
  }
export default slide
