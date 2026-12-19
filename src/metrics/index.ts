import { metaAI } from '../parser/exclusions'
import { languageVotes } from './language'
import { reelStats } from './reels'
import { contact, type Signal, type Contact } from './people'
import { counts, increment, type Profile, type Action, type Counts } from '../parser/schema'
export const monthNames = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
export const emojis = (s: string) =>
  s.match(
    /\p{Regional_Indicator}{2}|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?)*/gu,
  ) ?? []
export function aggregate(profile: Profile) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: profile.zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  })
  const people = new Map<string, Contact>()
  const reels = reelStats()
  const data = {
    reels: reels.stats,
    daily: {} as Record<string, Counts>,
    monthly: {} as Record<string, Counts>,
    ...profile,
    languages: { Hindi: 0, English: 0 },
    total: 0,
    skipped: 0,
    unknownDM: 0,
    available: counts(),
    hours: Array<number>(24).fill(0),
    days: counts(),
    months: Array<number>(12).fill(0),
    published: counts(),
    types: counts(),
    emoji: counts(),
    words: counts(),
    styles: counts(),
    longComment: '',
    searches: counts(),
    themes: counts(),
    saves: counts(),
    ads: counts(),
    storyTypes: counts(),
    storyEmoji: counts(),
    followers: counts(),
    following: counts(),
    unfollowed: counts(),
    close: counts(),
    removed: counts(),
    growth: Array<number>(12).fill(0),
    outgrowth: Array<number>(12).fill(0),
    first: '',
    firstTime: Infinity,
    posts: [] as { title: string; likes?: number; comments?: number }[],
    people: [] as Contact[],
    latest: 0,
  }
  let hourKey = -1,
    h = 0,
    m = 0,
    d = 0,
    y = 0
  function add(a: Action) {
    const { kind: k, time: t, incoming: inc } = a,
      name = a.name?.trim() || '',
      txt = a.text || ''
    if (metaAI(name) || (k === 'search' && metaAI(txt))) return
    if (t > 0 && Number.isFinite(t) && t < 8.64e15) {
      const key = Math.floor(t / 60000)
      if (hourKey !== key) {
        hourKey = key
        const p = Object.fromEntries(formatter.formatToParts(t).map((i) => [i.type, +i.value]))
        y = p.year
        m = p.month - 1
        h = p.hour
        d = Date.UTC(y, m, p.day) / 86400000
      }
    } else {
      y = 0
      hourKey = -1
    }
    if (name) {
      if (k === 'follower') data.followers[name] = t
      if (k === 'follow') data.following[name] = t
      if (k === 'close') data.close[name] = t
      if (k === 'removed') data.removed[name] = t
    }
    if (y !== profile.year) return
    reels.add(a, h, d)
    data.latest = Math.max(t, data.latest)
    if (k === 'follower') {
      data.growth[m]++
      if (name && t < data.firstTime) {
        data.first = name
        data.firstTime = t
      }
    }
    if (k === 'follow') data.outgrowth[m]++
    if (k === 'unfollow' && name) data.unfollowed[name] = t
    if (!inc && k !== 'follower' && k !== 'close' && k !== 'removed' && k !== 'ad') {
      const daily = (data.daily[d] ??= counts()),
        monthly = (data.monthly[m] ??= counts())
      increment(daily, k)
      increment(daily, 'h' + h)
      increment(monthly, k)
      if (k === 'dm' && a.group) increment(monthly, 'group')
      data.total++
      data.hours[h]++
      data.months[m]++
      increment(data.days, String(d))
    }
    increment(data.types, (inc ? 'in_' : '') + k)
    if (k === 'post' || k === 'reel' || k === 'publishedStory') increment(data.published, monthNames[m])
    if (k === 'post' && (a.likes != null || a.comments != null))
      data.posts.push({ title: txt || monthNames[m] + ' post', likes: a.likes, comments: a.comments })
    if (k === 'ad' && a.category) increment(data.ads, a.category)
    if (k === 'search') {
      increment(data.searches, name || txt)
      increment(
        data.themes,
        a.category || (txt.startsWith('#') ? 'Hashtags' : name ? 'Accounts' : 'Other searches'),
      )
    }
    if (k === 'save' && a.category) increment(data.saves, a.category)
    if (!inc && k === 'comment' && txt) {
      increment(
        data.styles,
        !/[\p{L}\p{N}]/u.test(txt) && emojis(txt).length
          ? 'Emoji only'
          : txt.trim().split(/\s+/).length === 1
            ? 'One word'
            : txt.length > 120
              ? 'Essays'
              : 'Short takes',
      )
      if (txt.length > data.longComment.length) data.longComment = txt
    }
    if (!inc && (k === 'story' || a.storyReply)) {
      increment(data.storyTypes, a.storyReply ? 'Replies' : a.category || 'Interactions')
      for (const e of emojis(txt)) increment(data.storyEmoji, e)
    }
    if (!inc && (k === 'dm' || k === 'comment') && txt) languageVotes(txt, data.languages)
    if (k === 'dm' && !inc) {
      for (const e of emojis(txt)) increment(data.emoji, e)
      for (const word of txt
        .toLowerCase()
        .replace(/https?:\S+/g, '')
        .match(/[\p{L}\p{M}']{2,}/gu) ?? []) {
        if (word.length < 40) increment(data.words, word)
      }
    }
    if (!name || ['ad', 'save', 'follower', 'follow', 'unfollow', 'close', 'removed'].includes(k))
      return
    const id = (a.group ? 'group:' : '') + name
    let c = people.get(id)
    if (!c) {
      c = contact(name, a.group)
      people.set(id, c)
    }
    if (k === 'search' || k === 'watch' || k === 'view') {
      c[k]++
      return
    }
    const touch = (key: Signal) => {
      c[inc ? 'in' : 'out'][key]++
      // Half-life of 180 days, measured against the end of the edition.
      c[inc ? 'recentIn' : 'recentOut'][key] +=
        2 ** (-Math.max(0, Date.UTC(profile.year + 1, 0, 1) - t) / 15552000000)
    }
    if (k === 'like' || k === 'comment' || k === 'story' || k === 'reaction' || k === 'dm') {
      touch(k)
      c.months[m]++
    }
    if (k !== 'dm') return
    if (a.shared) touch('share')
    if (a.storyReply) {
      touch('story')
      c.storyDM++
      if (!inc) c.storySent++
    }
    if (h < 5) c.night++
    if (h === 2) c.two++
    if (a.voice && !inc) c.voice++
    for (const e of emojis(txt)) increment(inc ? c.emojiIn : c.emojiOut, e)
    increment(c.days, String(d))
    const gap = t - c.last
    if (!a.group) {
      if (h < 5) c.afterDark[d] = (c.afterDark[d] || 0) | (inc ? 1 : 2)
      c.incomingRun = inc ? (c.received && gap >= 0 && gap <= 120000 ? c.incomingRun + 1 : 1) : 0
      c.burst = Math.max(c.burst, c.incomingRun)
      c.rally = c.last && gap >= 0 && gap <= 60000 && c.received !== !!inc ? c.rally + 1 : 1
      c.longestRally = Math.max(c.longestRally, c.rally)
    }
    if (!c.last || gap >= 86400000) {
      if (!inc) c.starts++
      if (c.last && !c.received) c.ends++
    }
    if (c.last && gap >= 0 && c.received !== !!inc) {
      if (inc) c.theirReply = Math.min(c.theirReply, gap)
      else {
        if (!a.group && gap < 3000) increment(data.monthly[m], 'fast')
        c.reply = Math.min(c.reply, gap)
        if (gap < 60000) c.quick++
      }
      if (gap >= 30 * 86400000) c.revival = Math.max(c.revival, gap)
    }
    if (t >= c.last) {
      c.last = t
      c.received = !!inc
      c.read = !!a.read
    }
  }
  return {
    data,
    add,
    finish() {
      reels.finish()
      data.people = Array.from(people.values())
      for (const c of data.people) if (c.last && !c.received) c.ends++
      return data
    },
  }
}
export type Stats = ReturnType<ReturnType<typeof aggregate>['finish']>
export const total = (a: Counts) => Object.values(a).reduce((n, v) => n + v, 0)
