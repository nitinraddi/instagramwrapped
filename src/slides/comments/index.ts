import type { Factory } from '../model'
const slide: Factory = ({ people, t, data, rows, options, r }) =>
  t('comment') && {
    title: 'Comment section',
    headline: 'You had thoughts.',
    value: t('comment'),
    detail: 'Comments · ' + (r(data.styles)[0]?.[0] || 'written this year'),
    rows: rows(people, (p) => p.out.comment),
    tone: data.longComment
      ? 'Longest · ' +
        (options.hide ? data.longComment.length + ' characters' : data.longComment.slice(0, 45))
      : '',
  }
export default slide
