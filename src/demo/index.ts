import { aggregate } from '../metrics'
import { kinds, type Action } from '../parser/schema'
export function demo() {
  const a = aggregate({ year: 2026, name: 'alex.rivera', zone: 'Asia/Kolkata' })
  kinds.forEach((k) => (a.data.available[k] = 1))
  let seed = 123
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const pick = <T>(list: T[]) => list[Math.floor(rand() * list.length)]
  const names =
    'mia.chen arjun.jpg sofia.wav jaypark leo.runs kaia.mov theo.exe bella.png sammy cam.era noahjpeg rohan.lens sara.art luca.mail luna.sun max.irl jay.patel ellie.cooks ivy.lane tomas ben.post simran.k elio.studio aditi ria.sun alex.mov jamie.o cam.p kyle.cats eli.travel shreya dani.design archie.jpg reese.d kiran.l sahil.q amara.t max.photo robin.jpg nadia.k'.split(
      ' ',
    )
  const start = Date.UTC(2026, 0, 1)
  for (let i = 0; i < names.length; i++) {
    const name = names[i],
      time = start + Math.floor(rand() * 320) * 86400000
    const add = (event: Partial<Action>) => a.add({ time, name, kind: 'like', ...event })
    if (i % 6 !== 0) add({ kind: 'follower' })
    if (i % 5 !== 0) add({ kind: 'follow' })
    if (i % 8 === 0) add({ kind: 'unfollow' })
    if (i < 7) add({ kind: 'close' })
    for (let n = 0; n < 20 + 300 / (i + 1); n++) {
      const incoming = i === 4 || (i !== 3 && rand() < 0.42)
      add({
        time: start + rand() * 3e10,
        kind: pick(
          incoming
            ? ['like', 'like', 'reaction', 'story', 'comment']
            : ['watch', 'view', 'like', 'like', 'like', 'search', 'comment', 'story'],
        ),
        incoming,
        text: pick(['😂', 'obsessed', 'this is so good 🔥', 'where was this?']),
      })
    }
  }
  const words = [
    'literally',
    'wait',
    'bestie',
    'honestly',
    'omg',
    'bro',
    'real',
    'please',
    'yesss',
    'same',
    'what',
  ]
  const icons = ['😂', '😭', '💀', '🫶', '🔥', '✨', '🤣', '❤️', '😭', '😂', '😂']
  for (const [i, name] of [
    ...names.slice(0, 17),
    'The Afterparty',
    'Sunday Club',
    'Trip TBD',
  ].entries()) {
    const group = i >= 17
    for (let day = 0; day < 350 - i * 2; day++) {
      if ((i === 2 && day > 40 && day < 102) || rand() > (group ? 0.48 : 1 / (1 + i * 0.26))) continue
      let time = start + day * 86400000 + pick([18, 16, 16, 17, 15, 12, 20, 21, 5]) * 3600000
      for (let j = 0; j < 4 + rand() * 12; j++) {
        time += Math.round(rand() * 110000)
        a.add({
          kind: 'dm',
          time,
          name,
          group,
          incoming: rand() < 0.52,
          shared: rand() < 0.16,
          storyReply: rand() < 0.06,
          voice: rand() < 0.12,
          text: pick(words) + ' ' + pick(words) + ' ' + pick(icons),
          read: rand() < 0.1,
        })
      }
    }
  }
  for (let i = 0; i < 520; i++) {
    const time = start + rand() * 3e10
    a.add({
      kind: pick(['ad', 'save', 'save', 'publishedStory', 'publishedStory', 'reel', 'post']),
      time,
      category: pick(['Travel', 'Food', 'Music', 'Design', 'Sneakers']),
      likes: Math.floor(rand() * 2000),
      comments: Math.floor(rand() * 80),
      text: pick([
        'Last light in Lisbon',
        'Summer on film',
        'Good company',
        'Out of office',
        'Scenes from home',
      ]),
    })
  }
  for (let i = 0; i < 16; i++)
    a.add({ kind: 'reaction', incoming: true, name: 'mica.moon', time: start + i * 86400000 })
  const topics = ['Comedy', 'Travel', 'Music', 'Food', 'Sports']
  for (let day = 0; day < 7; day++) {
    for (const hour of [3, 8, 13, 17]) {
      let time = start + (334 + day) * 86400000 + hour * 3600000
      for (let i = 0; i < (hour === 17 ? 95 : 35); i++) {
        time += (3 + Math.floor(rand() * 26)) * 1000
        const topic = topics[Math.floor(rand() ** 1.65 * topics.length)]
        const creator = pick(['mood.loop', 'sunsetclub', 'frame.by.frame', 'afterhours', 'mood.loop'])
        const reelInfo = { topic, creator }
        a.add({ kind: 'watch', time, reelInfo })
        if (rand() < 0.19) a.add({ kind: rand() < 0.84 ? 'like' : 'save', time, reelInfo })
      }
    }
  }
  return a.finish()
}
