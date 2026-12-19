import type { Factory } from '../model'
const slide: Factory = ({ t, r, data, say }) =>
  t('save') && {
    title: 'Bookmarks',
    headline: say(
      'Worth keeping.',
      'For later, obviously.',
      'You’ll revisit these, right?',
      'The graveyard of good ideas.',
    ),
    value: t('save'),
    detail: 'posts saved for later',
    rows: r(data.saves),
    art: 'ticket',
  }
export default slide
