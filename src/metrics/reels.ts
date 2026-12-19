import { counts, increment, type Action } from '../parser/schema'
import { metaAI } from '../parser/exclusions'

// Match whole terms only. Raw captions and hashtags never enter the story.
const genres = {
  Comedy:
    'memes meme memesdaily relatable funny comedy humour humor standup sketchcomedy satire jokes desimemes dankmemes मजाक',
  Food: 'food foodies foodie streetfood cooking recipe recipes baking chef biryani restaurant restaurants खाने खाना',
  Travel:
    'travel travelling wanderlust vacation trekking beaches tourism travelgram mountains travelreels hiking यात्रा',
  Music: 'music songs song singer singing guitar concert rap hiphop remix lyrics संगीत गाना',
  Dance: 'dance dancer dancers choreography dancing dancereels नाच',
  'Film & TV':
    'movies movie film films cinema bollywood tollywood kollywood hollywood anime netflix webseries kdrama फिल्म',
  Sports:
    'sports sport cricket football soccer ipl kohli messi ronaldo f1 nba basketball badminton क्रिकेट',
  Fitness: 'gym fitness workouts workout bodybuilding running gymmotivation yoga training',
  Style: 'fashion makeup skincare beauty ootd outfit outfits streetwear styling',
  Gaming: 'gaming games gamers gamer esports bgmi valorant minecraft gameplay',
  Pets: 'pets pet dogs dog puppy puppies cats cat kittens kitten dogsofinstagram catsofinstagram',
  Tech: 'coding programming software tech technology gadgets developer robotics',
  'Art & design': 'photography art painting artist sketch drawing illustration design architecture',
  'Cars & bikes': 'cars bikes supercars automotive motorbike motorcycle motorsport carsofinstagram',
  Relationships: 'relationship relationships couples couple dating breakup shaadi romance प्यार',
}
const lookup = new Map(
  Object.entries(genres).flatMap(([key, words]) =>
    words.split(' ').map((word) => [word, key] as const),
  ),
)
export function reelTopic(text: string) {
  const votes = new Map<string, number>()
  const tokens =
    text
      .toLowerCase()
      .replace(/https?:\/\/\S+|@[\w.]+/gu, '')
      .match(/[\p{L}\p{M}\p{N}]+/gu) ?? []
  for (const token of new Set(tokens)) {
    const genre = lookup.get(token)
    if (genre) votes.set(genre, (votes.get(genre) ?? 0) + 1)
  }
  return [...votes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''
}

export function reelStats() {
  const tastes = () => ({ topics: counts(), creators: counts() })
  const stats = {
    watches: 0,
    likes: 0,
    saves: 0,
    sent: 0,
    hours: Array<number>(24).fill(0),
    days: counts(),
    timed: 0,
    recordedMs: 0,
    estimatedMs: 0,
    gaps: 0,
    watched: tastes(),
    engaged: tastes(),
  }
  // Consecutive videos may share a timestamp. Mixed batches break the chain.
  const batches = new Map<number, boolean>()
  function add(a: Action, hour: number, day: number) {
    if (a.incoming) return
    const info = a.reelInfo
    if (a.kind === 'watch') batches.set(a.time, !!info && batches.get(a.time) !== false)
    if (!info || metaAI(info.creator)) return
    if (a.kind === 'watch') {
      stats.watches++
      stats.hours[hour]++
      increment(stats.days, String(day))
      if (info.watchMs != null && Number.isFinite(info.watchMs) && info.watchMs >= 0) {
        stats.timed++
        stats.recordedMs += info.watchMs
      }
    } else if (a.kind === 'like') stats.likes++
    else if (a.kind === 'save') stats.saves++
    else if (a.kind === 'dm') stats.sent++
    else return
    const target = a.kind === 'watch' ? stats.watched : stats.engaged
    increment(target.creators, info.creator)
    increment(target.topics, info.topic)
  }
  function finish() {
    if (stats.timed || !stats.watches) return
    stats.estimatedMs = stats.gaps = 0
    let last = 0
    for (const time of [...batches.keys()].sort((a, b) => a - b)) {
      const confirmed = batches.get(time)
      if (confirmed && last && time - last <= 60000) {
        stats.estimatedMs += time - last
        stats.gaps++
      }
      last = confirmed ? time : 0
    }
  }
  return { stats, add, finish }
}
