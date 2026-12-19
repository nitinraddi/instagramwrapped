import type { Factory } from '../model'
const slide: Factory = ({ people, groups, t, data, options }) => {
  const v = people.filter((p) => p.from + p.to + p.interest > 0).length
  return v ||
    groups.length ||
    Object.keys(data.close).length ||
    (options.spicy && (t('unfollow') || (data.available.follow && data.available.follower)))
    ? {
        title: 'Your People',
        headline: 'Chapter two',
        value: 'Your People',
        detail: 'The faces behind the numbers.',
        art: 'people',
        tone: 'Playful estimates from your activity only.',
      }
    : false
}
export default slide
