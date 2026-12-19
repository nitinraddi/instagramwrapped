import { total } from '../../metrics'
import type { Factory, Row } from '../model'

function elapsed(ms: number) {
  const seconds = Math.round(ms / 1000)
  if (seconds < 60) return seconds + 's'
  const m = Math.floor(seconds / 60)
  return m < 60 ? m + 'm ' + (seconds % 60) + 's' : Math.floor(m / 60) + 'h ' + (m % 60) + 'm'
}
const hour = (h: number) => (h % 12 || 12) + (h < 12 ? ' AM' : ' PM')
export const reels: Factory = ({ data, date, say }) => {
  const r = data.reels
  if (!r.watches) return false
  const days = Object.keys(r.days).sort((a, b) => +a - +b)
  const span = date(days[0]) + (days.length > 1 ? ' – ' + date(days.at(-1)!) : '')
  const measured = r.timed > 0
  const estimate = r.gaps > 0
  const peak = r.hours.indexOf(Math.max(...r.hours))
  const time = elapsed(measured ? r.recordedMs : r.estimatedMs)
  const average =
    measured && r.timed
      ? elapsed(r.recordedMs / r.timed)
      : estimate && r.gaps
        ? elapsed(r.estimatedMs / r.gaps)
        : ''
  const rows = r.hours
    .map((v, h): Row => [hour(h), v])
    .filter(([, v]) => v)
    .sort((a, b) => Number(b[1]) - Number(a[1]))
  return {
    title: 'Reels · Watch time',
    headline: say(
      'Your Reels rewind',
      'Just one more Reel…',
      'A quick scroll, you said.',
      'Your thumb did overtime.',
    ),
    hue: 238,
    value: measured || estimate ? time : r.watches,
    detail: measured
      ? 'Watch time · ' + r.timed.toLocaleString('en-US') + ' timed views'
      : estimate
        ? 'Estimated time on Reels'
        : 'Reel views · time unavailable',
    series: r.hours,
    tone: 'Watch history  ·  ' + span + ', ' + data.year,
    rows,
    more: [
      ['Reel views', r.watches],
      ['Peak hour', hour(peak)],
      ['Active days', days.length],
      ...(average ? [['Average per recorded/estimated interval', average] as Row] : []),
      ...(measured || estimate ? [[measured ? 'Recorded time' : 'Estimated time', time] as Row] : []),
      ...r.hours.map((v, h): Row => [hour(h) + ' · views', v]),
    ],
    note:
      (measured
        ? 'Summed explicit watch durations for ' + r.timed + ' of ' + r.watches + ' Reel views.'
        : estimate
          ? 'Instagram supplied timestamps only. We added ' +
            r.gaps +
            ' gaps of up to 60 seconds between consecutive Reel-only timestamps. Mixed batches and longer gaps break the chain. Pauses may count, and final views have no end time.'
          : 'No playback durations or closely spaced Reel timestamps were available to estimate time.') +
      ' Counts cover the dates shown, including repeat views. Peak hour uses ' +
      data.zone +
      '.',
  }
}

export const taste: Factory = ({ data, options, ranked, say }) => {
  const r = data.reels
  const signals = r.likes + r.saves + r.sent
  if (!signals && !r.watches) return false
  const engagement = total(r.engaged.topics) > 0 || total(r.engaged.creators) > 0
  const source = engagement ? r.engaged : r.watched
  const topics = ranked(source.topics)
  const creators: Row[] = ranked(source.creators).map(([n, v], i) => [
    options.hide ? 'Creator ' + (i + 1) : n,
    v,
  ])
  const actions: Row[] = [
    ['Likes', r.likes],
    ['Saves', r.saves],
    ['Shares sent', r.sent],
  ].filter(([, v]) => v) as Row[]
  const mode = topics.length ? 'topics' : creators.length ? 'creators' : 'actions'
  const list = mode === 'topics' ? topics : mode === 'creators' ? creators : actions
  if (!list.length) return false
  const rows = list.slice(0, 5)
  const count =
    mode === 'topics' ? total(source.topics) : mode === 'creators' ? total(source.creators) : signals
  const unit = engagement || mode === 'actions' ? 'interactions' : 'views'
  return {
    title: 'Reels · Your taste',
    headline:
      mode === 'actions'
        ? 'Your Reel reactions'
        : !engagement
          ? 'What filled your feed?'
          : say(
              'Your favorite Reels',
              'Your algorithm has a type.',
              'Your feed gave you away.',
              'Predictable? You?',
            ),
    hue: 320,
    art: mode,
    value: rows[0][0],
    detail:
      mode === 'topics'
        ? 'Topics in ' + count.toLocaleString('en-US') + ' classified ' + unit
        : mode === 'creators'
          ? 'Creators by ' + unit
          : 'Your interactions with Reels',
    rows,
    series: [count],
    tone:
      mode === 'topics' && creators.length
        ? 'Top creator  ·  ' + creators[0][0]
        : engagement || mode === 'actions'
          ? actions.map(([k, v]) => v + ' ' + k.toLowerCase()).join('  ·  ')
          : 'Based on exported Reel views',
    more: [
      ...actions,
      ['Preference basis', engagement ? 'Likes, saves and shares' : 'Watched Reels'],
      ...topics.map(([t, v]): Row => ['Topic · ' + t, v]),
      ...creators.map(([n, v]): Row => ['Creator · ' + n, v]),
    ],
    note:
      (engagement || mode === 'actions'
        ? 'Each recorded Reel like, save or outgoing share counts once. A Reel can have multiple interactions.'
        : 'These are patterns in watched Reels. There was too little information about your likes, saves or shares to infer favorites.') +
      (topics.length
        ? ' We guess one topic per match using keywords in captions, tags and categories. Percentages cover classified entries only. Ambiguous matches can be wrong.'
        : '') +
      ' Creator rankings use entries with an identified creator.',
  }
}
