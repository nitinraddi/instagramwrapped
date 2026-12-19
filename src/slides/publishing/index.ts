import type { Factory } from '../model'
const slide: Factory = ({ t, r, data }) => {
  const v = t('post') + t('reel') + t('publishedStory')
  return (
    v && {
      title: 'Creator era',
      headline: 'Straight to the feed.',
      value: v,
      detail: 'shares · busiest in ' + r(data.published)[0][0],
      rows: [
        ['Posts', t('post')],
        ['Reels', t('reel')],
        ['Stories', t('publishedStory')],
      ].filter((x) => x[1]) as [string, number][],
    }
  )
}
export default slide
