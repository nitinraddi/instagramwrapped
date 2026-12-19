import type { Factory } from '../model'
const slide: Factory = ({ data, t, name, monthNames }) =>
  t('follower') + t('follow') && {
    headline: 'Growing together.',
    title: 'New connections',
    value: t('follower') || t('follow'),
    detail: t('follower') ? 'new followers in your export' : 'new follows in your export',
    more: monthNames.map((n, i) => [
      n,
      data.growth[i] + ' followers · ' + data.outgrowth[i] + ' follows',
    ]),
    series: [...data.growth, ...data.outgrowth],
    rows: [
      ['New follows', t('follow')],
      ['First follower', name(data.first) || '—'],
      ['Follows / unfollows', t('follow') + ' / ' + t('unfollow')],
    ],
  }
export default slide
