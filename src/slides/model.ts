import { type Stats, monthNames } from '../metrics'
import { headline } from './tone'
import { score, defaults, longest, top, type Person } from '../metrics/people'
import { ranked, type Counts } from '../parser/schema'
export type Row = [string, number | string]
export type Slide = {
  id: string
  chapter: number
  title: string
  headline: string
  value: string | number
  detail: string
  rows: Row[]
  note: string
  art: string
  series: number[]
  tone: string
  hue: number
  more?: Row[]
  icons?: string[]
}
export type Options = { tone: number; hide: boolean; spicy: boolean; weights: typeof defaults }
export const initial: Options = { tone: 1, hide: false, spicy: true, weights: defaults }
export const tones = ['Wholesome', 'Witty', 'Roasty', 'Savage']
export function context(data: Stats, options: Options) {
  const { tone, hide, weights } = options
  const list = data.people.map((c) => score(c, weights)),
    people = list.filter((c) => !c.group),
    groups = list.filter((c) => c.group && c.dm),
    dm = people.filter((c) => c.dm)
  const aliases = new Map<string, string>()
  const name = (n: string) => {
    if (!hide || !n) return n
    if (!aliases.has(n)) aliases.set(n, 'Friend ' + (aliases.size + 1))
    return aliases.get(n)!
  }
  const r = (dict: Counts, n = 5, privateName = false): Row[] =>
    ranked(dict)
      .slice(0, n)
      .map(([k, v]) => [privateName ? name(k) : k, v])
  const rows = (arr: Person[], fn: (p: Person) => number, n = 5, unit = ''): Row[] =>
    top(arr, fn, n).map((p) => [name(p.name), unit ? Math.round(fn(p)) + unit : Math.round(fn(p))])
  const peak = data.hours.indexOf(Math.max(...data.hours))
  const busiest = ranked(data.days)[0]
  const date = (d: string) =>
    new Date(+d * 86400000).toLocaleDateString('en-US', {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'short',
    })
  const t = (k: string) => data.types[k] || 0
  const say = (...choices: string[]) => choices[tone]
  const pct = (n: number, d: number) => Math.round((100 * n) / Math.max(1, d)) + '%'
  const age = Math.min(99, Math.ceil(Math.log2(data.total + 1) * 2))
  const duration = (ms: number) =>
    ms >= 86400000
      ? Math.floor(ms / 86400000) + 'd'
      : ms >= 3600000
        ? Math.floor(ms / 3600000) + 'h'
        : ms >= 60000
          ? Math.floor(ms / 60000) + 'm'
          : (ms / 1000).toFixed(1) + 's'
  const speed = (their = false) =>
    dm
      .filter((c) => Number.isFinite(their ? c.theirReply : c.reply))
      .sort((a, b) => (their ? a.theirReply - b.theirReply : a.reply - b.reply))[0]
  const note =
    'Playful ranking · Likes, comments, story actions, DMs, shares and reactions use the weights in Settings. Older activity halves in weight every 180 days.'
  const one = Object.keys(data.following).filter((n) => !(n in data.followers))
  return {
    data,
    options,
    t,
    r,
    rows,
    people,
    groups,
    list,
    dm,
    peak,
    busiest,
    date,
    name,
    say,
    pct,
    age,
    duration,
    speed,
    note,
    one,
    longest,
    monthNames,
    top,
    ranked,
  }
}
export type Context = ReturnType<typeof context>
export type Factory = (ctx: Context) => Partial<Slide> | false | undefined | 0 | '' | null
export function compose(data: Stats, options: Options, factories: Record<string, Factory>) {
  const ctx = context(data, options)
  const slides: Slide[] = []
  let chapter = 1
  Object.entries(factories).forEach(([id, fn], i) => {
    if (id === 'people') chapter = 2
    if (!options.spicy && ['casefile', 'suspects', 'radar', 'ghost', 'autopsy'].includes(id)) return
    const config = fn(ctx)
    if (!config) return
    const s: Slide = {
      id,
      chapter,
      art: id,
      title: '',
      headline: '',
      value: '',
      rows: [],
      detail: '',
      note: '',
      series: [],
      tone: '',
      hue:
        [260, 317, 219, 248, 338, 275, 308, 225, 264, 340, 240, 292, 324, 205, 310, 265, 347, 225][
          i % 18
        ] +
        chapter * 4,
      ...config,
    }
    s.headline = headline(id, options.tone, s.headline)
    if (s.chapter === 2 && s.id !== 'people' && s.id !== 'credits' && !s.note)
      s.note =
        'Playful summary of the available 2026 activity. Counts are based on the export only. Missing categories can change the ranking.'
    slides.push(s)
  })
  return slides
}
