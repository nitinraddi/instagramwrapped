import { it, expect } from 'vitest'
import { aggregate } from '../src/metrics'
import { score } from '../src/metrics/people'
import { automatic, languageVotes } from '../src/metrics/language'
import { parse } from '../src/parser'
import { compose, initial } from '../src/slides/model'
import { factories } from '../src/slides'
const base = Date.UTC(2026, 4, 1, 2)
const fresh = () => aggregate({ name: 'Me', year: 2026, zone: 'UTC' })
it('detects Devanagari and Hinglish locally, ignores links, incoming and out-of-year messages', () => {
  const a = fresh()
  a.add({ kind: 'dm', name: 'Alex', incoming: true, text: 'how are you today', time: base })
  a.add({ kind: 'dm', name: 'Alex', text: 'how are you today', time: base - 365 * 86400000 })
  a.add({ kind: 'comment', text: 'kya kar raha hai bhai https://i.like.you', time: base })
  expect(a.data.languages).toEqual({ Hindi: 5, English: 0 })
  expect(automatic(a.data.languages)).toBe('Hindi')
  const votes = { Hindi: 0, English: 0 }
  languageVotes('तुम कैसे हो', votes)
  expect(automatic(votes)).toBe('Hindi')
  languageVotes('what are you doing today', votes)
  expect(automatic(votes)).toBe('English')
})
it('excludes Meta AI paths, participants, group senders, searches, and reactions before scoring', async () => {
  const thread = (name: string) =>
    JSON.stringify({
      participants: [{ name: 'Me' }, { name }],
      messages: [
        { sender_name: name, timestamp_ms: base, content: 'hey' },
        {
          sender_name: 'Me',
          timestamp_ms: base + 1000,
          content: 'hello',
          reactions: [{ actor: 'Meta AI' }],
        },
      ],
    })
  const group = JSON.stringify({
    participants: ['Me', 'Bee', 'Meta AI'].map((name) => ({ name })),
    messages: [{ sender_name: 'Meta AI', timestamp_ms: base, content: 'spam' }],
  })
  const files = [
    thread('Meta AI ✨'),
    thread('Bee'),
    thread('bot'),
    group,
    JSON.stringify([{ title: 'meta.ai', timestamp: base }]),
  ].map((v, i) => new File([v], i === 4 ? 'liked_posts.json' : 'message_1.json'))
  const d = await parse({
    files,
    owner: 'Me',
    zone: 'UTC',
    paths: [
      'x/message_1.json',
      'bee/message_1.json',
      'meta_ai_543/message_1.json',
      'g/message_1.json',
      'liked_posts.json',
    ],
  })
  expect(d.total).toBe(1)
  expect(d.people.map((p) => p.name)).toEqual(['Bee'])
  expect(d.types.in_dm).toBe(1)
  expect(d.types.in_reaction).toBeUndefined()
  const a = fresh()
  a.add({ kind: 'search', time: base, text: '@meta_ai' })
  expect(a.data.total).toBe(0)
})
it('measures four friend patterns using actual direction, local dates and reply gaps', () => {
  const a = fresh()
  const msg = (seconds: number, incoming: boolean) =>
    a.add({ kind: 'dm', time: base + seconds * 1000, incoming, name: 'Alex', text: '😭' })
  msg(0, true)
  msg(60, true)
  msg(120, true)
  msg(140, false)
  msg(141, true)
  msg(145, false)
  msg(86400, false)
  msg(86500, true)
  const stats = a.finish(),
    p = score(stats.people[0])
  expect(p).toMatchObject({
    sharedNights: 2,
    burst: 3,
    longestRally: 4,
    twin: { icon: '😭', pairs: 3 },
  })
  const deck = compose(stats, initial, factories)
  for (const id of ['burst', 'midnight', 'twins', 'rally'])
    expect(deck.find((s) => s.id === id)?.rows[0][0]).toBe('Alex')
})
it('ignores isolated, group and slow messages for the four new cards', () => {
  const a = fresh()
  for (let i = 0; i < 8; i++)
    a.add({ kind: 'dm', time: base + 200000 * i, incoming: true, name: 'Sam' })
  for (let i = 0; i < 8; i++)
    a.add({ kind: 'dm', time: base + 1000 * i, group: true, incoming: true, name: 'Group' })
  const deck = compose(a.finish(), initial, factories)
  expect(deck.some((s) => ['burst', 'midnight', 'twins', 'rally'].includes(s.id))).toBe(false)
})
