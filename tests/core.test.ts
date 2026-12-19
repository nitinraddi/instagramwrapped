import { it, expect } from 'vitest'
import { parse, normalize } from '../src/parser'
import { records } from '../src/parser/records'
import { timestamp, repair } from '../src/parser/schema'
import { aggregate } from '../src/metrics'
import { score, contact, top, longest, defaults } from '../src/metrics/people'
const profile = { name: 'Me', year: 2026, zone: 'Asia/Kolkata' }
const t = Date.UTC(2026, 0, 1)
it('repairs mixed strings and reads seconds, ms and ISO', () => {
  const original = '🦋 café 日本'
  expect(repair('你好 ' + Buffer.from(original).toString('latin1'))).toBe('你好 ' + original)
  for (const x of [t, t / 1000, new Date(t).toISOString()]) expect(timestamp(x)).toBe(t)
})
it('parses nested records across single byte chunks', async () => {
  const rows = [{ x: '👋 ] " test', a: [{ n: 2 }] }, { s: 'abc' }]
  const stream = new ReadableStream({
    start(c) {
      for (const b of new TextEncoder().encode(JSON.stringify({ data: rows })))
        c.enqueue(Uint8Array.of(b))
      c.close()
    },
  })
  const out = []
  for await (const [, v] of records(stream)) out.push(v)
  expect(out).toEqual(rows)
})
it('supports legacy and nested owner labels', () => {
  const path = 'your_instagram_activity/likes/liked_posts.json'
  expect(normalize(path, { title: 'Sam', string_list_data: [{ timestamp: t / 1000 }] })).toMatchObject({
    name: 'Sam',
    kind: 'like',
    time: t,
  })
  expect(
    normalize(path, {
      timestamp: t,
      label_values: [{ title: 'Owner', dict: [{ dict: [{ label: 'Username', value: 'Sam' }] }] }],
    }),
  ).toMatchObject({ name: 'Sam', kind: 'like', time: t })
})
it('merges newest-first pages before measuring replies', async () => {
  const file = (i: number, sender_name: string) =>
    new File(
      [
        JSON.stringify({
          participants: [{ name: 'Me' }, { name: 'Sam' }],
          messages: [{ sender_name, timestamp_ms: t - i * 3000, content: 'hello hello 😂' }],
        }),
      ],
      'message_' + i + '.json',
    )
  const stats = await parse({ files: [file(1, 'Me'), file(2, 'Sam')], zone: profile.zone, owner: 'Me' })
  expect(stats.people[0]).toMatchObject({ reply: 3000, quick: 1, ends: 1 })
  expect(stats.types).toMatchObject({ dm: 1, in_dm: 1 })
  expect(stats.words.hello).toBe(2)
  expect(stats.emoji['😂']).toBe(1)
})
it('uses local calendar and excludes out of year events', () => {
  const a = aggregate(profile)
  for (const i of [-8, -4, 20, 44]) a.add({ kind: 'like', time: t + i * 3600000, name: 'person' })
  const d = a.finish()
  expect(d.total).toBe(3)
  expect(d.hours[1]).toBe(3)
  expect(longest(d.days)).toBe(3)
})
it('scores directional interactions, ties and empty inputs', () => {
  const x = contact('Zed')
  x.recentIn.like = 2
  x.recentOut.share = 3
  const list = [score(x), score({ ...x, name: 'Amy' })]
  expect(list[0].to).toBe(15)
  expect(score(x, { ...defaults, like: 4 }).from).toBe(8)
  expect(top(list, (p) => p.from)[0].name).toBe('Amy')
  expect(top([], (p) => p.from)).toEqual([])
  expect(score(contact('')).best).toBe(0)
})
it('measures growth, shares, unanswered gaps, groups and story signals', () => {
  const a = aggregate(profile)
  for (const kind of [
    'follower',
    'follow',
    'close',
    'unfollow',
    'post',
    'save',
    'story',
    'comment',
    'search',
    'watch',
    'ad',
  ] as const)
    a.add({ kind, time: t, name: 'A', text: '🔥', category: 'Art', likes: 12 })
  a.add({ kind: 'dm', time: t, name: 'A', shared: true })
  a.add({ kind: 'dm', time: t + 31 * 86400000, name: 'A', incoming: true, storyReply: true })
  a.add({ kind: 'dm', time: t, name: 'Team', group: true, voice: true })
  const d = a.finish(),
    p = score(d.people[0])
  expect(d.first).toBe('A')
  expect(d.growth[0]).toBe(1)
  expect(d.outgrowth[0]).toBe(1)
  expect(d.posts[0].likes).toBe(12)
  expect(d.ads.Art + d.saves.Art + d.storyTypes.Art).toBe(3)
  expect(d.styles['Emoji only']).toBe(1)
  expect(d.storyEmoji['🔥']).toBe(1)
  expect(p.revival).toBe(31 * 86400000)
  expect(p.out.share).toBe(1)
  expect(p.interest).toBe(6)
  expect(d.people[1].voice).toBe(1)
  expect(p.best).toBeGreaterThanOrEqual(25)
})
