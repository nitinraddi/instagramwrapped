import { counts, type Counts } from '../../parser/schema'
export const defaults = { like: 1, comment: 4, story: 3, dm: 2, share: 5, reaction: 2 }
export type Weights = typeof defaults
export type Signal = keyof Weights
const signals = () => ({ like: 0, comment: 0, story: 0, dm: 0, share: 0, reaction: 0 })
export function contact(name: string, group = false) {
  return {
    name,
    group,
    in: signals(),
    out: signals(),
    recentIn: signals(),
    recentOut: signals(),
    search: 0,
    view: 0,
    watch: 0,
    night: 0,
    two: 0,
    voice: 0,
    afterDark: counts(),
    incomingRun: 0,
    burst: 0,
    rally: 0,
    longestRally: 0,
    starts: 0,
    ends: 0,
    quick: 0,
    reply: Infinity,
    theirReply: Infinity,
    revival: 0,
    last: 0,
    received: false,
    read: false,
    days: counts(),
    months: Array<number>(12).fill(0),
    emojiIn: counts(),
    emojiOut: counts(),
    storyDM: 0,
    storySent: 0,
  }
}
export type Contact = ReturnType<typeof contact>
export function score(c: Contact, w = defaults) {
  const sum = (s: Weights) => (Object.keys(w) as Signal[]).reduce((a, k) => a + s[k] * w[k], 0)
  const from = sum(c.recentIn),
    to = sum(c.recentOut),
    dm = c.in.dm + c.out.dm
  const balance = dm ? (2 * Math.min(c.in.dm, c.out.dm)) / dm : 0
  const speed = (Math.exp(-c.reply / 60000) + Math.exp(-c.theirReply / 60000)) / 2
  const shared = Object.keys(c.emojiIn).filter((k) => c.emojiOut[k]).length
  const streak = longest(c.days)
  const best = Math.round(
    25 * balance +
      20 * speed +
      10 * Math.min(1, shared / 4) +
      15 * Math.min(1, (c.in.share + c.out.share) / 20) +
      10 * Math.min(1, c.night / 15) +
      20 * Math.min(1, streak / 14),
  )
  const radar = Math.round(
    30 * Math.min(1, dm / 200) +
      25 * Math.min(1, c.night / 20) +
      25 * speed +
      20 * Math.min(1, (c.storyDM + c.in.story + c.out.story) / 10),
  )
  const interest = c.search * 4 + c.view + c.watch + Math.max(0, c.search + c.view + c.watch - 1)
  const spikes = c.months.map((n, i) => (i ? n - c.months[i - 1] : 0))
  const visible = sum({ ...c.recentIn, dm: 0, share: 0 })
  return {
    ...c,
    sharedNights: Object.values(c.afterDark).filter((v) => v === 3).length,
    twin: Object.keys(c.emojiIn)
      .map((k) => ({ icon: k, pairs: Math.min(c.emojiIn[k], c.emojiOut[k] || 0) }))
      .sort((a, b) => b.pairs - a.pairs || a.icon.localeCompare(b.icon))[0],
    from,
    to,
    dm,
    best,
    radar,
    interest,
    streak,
    spike: Math.max(...spikes),
    spikeMonth: spikes.indexOf(Math.max(...spikes)),
    visible,
  }
}
export type Person = ReturnType<typeof score>
export function longest(days: Counts) {
  let max = 0,
    len = 0,
    prev = -2
  for (const day of Object.keys(days)
    .map(Number)
    .sort((a, b) => a - b)) {
    len = day === prev + 1 ? len + 1 : 1
    prev = day
    max = Math.max(max, len)
  }
  return max
}
export function top(list: Person[], value: (c: Person) => number, n = 5) {
  return list
    .filter((c) => value(c) > 0 && Number.isFinite(value(c)))
    .sort((a, b) => value(b) - value(a) || a.name.localeCompare(b.name))
    .slice(0, n)
}
