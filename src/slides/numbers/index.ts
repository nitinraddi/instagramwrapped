import type { Factory, Row } from '../model'
const slide: Factory = ({ data, t, say, longest, r, name, speed, duration }) =>
  data.total && {
    title: 'By the numbers',
    headline: say(
      'Small moments add up.',
      'You did a thing.',
      'Quiet year, huh?',
      'Touch grass. Seriously.',
    ),
    value: data.total,
    detail: 'recorded actions in 2026',
    more: (
      [
        ['Likes', t('like')],
        ['DMs sent', t('dm')],
        ['Comments', t('comment')],
        ['Saves', t('save')],
        ['Videos watched', t('watch')],
        ['Posts viewed', t('view')],
        ['Longest streak', longest(data.days) + ' days'],
        ['Posts', t('post')],
        ['Reels', t('reel')],
        ['Stories', t('publishedStory')],
        ['New followers', t('follower')],
        ['New follows', t('follow')],
        ['Searches', t('search')],
        ['Top ad category', r(data.ads)[0]?.[0]],
        ['Fastest reply', speed() ? duration(speed().reply) + ' to ' + name(speed().name) : ''],
      ] as Row[]
    ).filter(([, v]) => !!v),
    rows: [
      ['Likes', t('like')],
      ['DMs sent', t('dm')],
      ['Comments', t('comment')],
      ['Saves', t('save')],
      ['Videos watched', t('watch')],
      ['Posts viewed', t('view')],
    ]
      .filter((x) => x[1])
      .slice(0, 4) as [string, number][],
  }
export default slide
