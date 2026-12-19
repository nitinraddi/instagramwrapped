import type { Language } from '../metrics/language'

export const moods = ['Hype', 'Playful', 'Suspense', 'After hours', 'Besties', 'Drama'] as const
export type Mood = (typeof moods)[number]
export type Track = {
  id: string
  title: string
  artist: string
  file: string
  mood: Mood
  lang?: Language
  cue: number
  source?: string
  license?: string
}
const commons = 'https://commons.wikimedia.org/wiki/File:'
const km = 'Kevin MacLeod'
const cc = 'CC BY 4.0'
const sa = 'CC BY-SA 3.0'
const by = 'CC BY 3.0'
function hook(
  id: string,
  title: string,
  mood: Mood,
  cue: number,
  artist = km,
  source = '',
  license = cc,
  lang?: Language,
): Track {
  return {
    id,
    title,
    mood,
    cue,
    artist,
    file: '/hooks/' + id + '.mp3',
    source:
      source ||
      'https://incompetech.com/music/royalty-free/mp3-royaltyfree/' +
        encodeURIComponent(title) +
        '.mp3',
    license,
    lang,
  }
}
export const catalog = [
  hook('unity', 'Unity', 'Hype', 44.88, 'TheFatRat', commons + 'TheFatRat_-_Unity.flac', by),
  hook(
    'monkeys',
    'Monkeys Spinning Monkeys',
    'Playful',
    0.12,
    km,
    commons + 'Monkeys_Spinning_Monkeys_(ISRC_USUAN1400011).mp3',
    by,
  ),
  hook('sneaky', 'Sneaky Snitch', 'Suspense', 27.8, km, commons + 'Sneaky_Snitch_by_Kevin_MacLeod.ogg'),
  hook('duck', 'Fluffing a Duck', 'Playful', 3.85),
  hook('weasel', 'Scheming Weasel faster', 'Suspense', 11.76),
  hook('carefree', 'Carefree', 'Besties', 9.83),
  hook('elevator', 'Local Forecast - Elevator', 'Drama', 12.6),
  hook(
    'satie',
    'Gymnopédie No. 1',
    'After hours',
    11.91,
    'Erik Satie · Kevin MacLeod',
    commons + 'Kevin_MacLeod_-_Erik_Satie_Gymnopedie_No_1.ogg',
    by,
  ),
  hook('jalandhar', 'Jalandhar', 'Hype', 27.52),
  hook('indore', 'Indore', 'Drama', 53.94),
  hook(
    'school',
    'Dropping Out of School',
    'After hours',
    59.82,
    'Brad Sucks',
    commons + '01_-_Brad_Sucks_-_Dropping_out_of_School.ogg',
    sa,
    'English',
  ),
  hook(
    'binbataye',
    'Binbataye',
    'After hours',
    14.52,
    'Gadadharadas',
    commons + 'Binbataye_Hindi_pop.oga',
    sa,
    'Hindi',
  ),
]
export const scenes: Record<string, [Mood, string]> = {
  cover: ['Hype', 'unity'],
  numbers: ['Hype', 'jalandhar'],
  orbit: ['After hours', 'satie'],
  podium: ['Besties', 'carefree'],
  constellation: ['After hours', 'vocal'],
  rain: ['Playful', 'monkeys'],
  words: ['Playful', 'duck'],
  trading: ['Hype', 'unity'],
  reels: ['Playful', 'elevator'],
  taste: ['Besties', 'vocal'],
  vibe: ['Drama', 'indore'],
  people: ['Besties', 'vocal'],
  burst: ['Playful', 'monkeys'],
  casefile: ['Suspense', 'sneaky'],
  suspects: ['Suspense', 'weasel'],
  silent: ['After hours', 'satie'],
  fan: ['Hype', 'unity'],
  twins: ['Playful', 'duck'],
  balance: ['Drama', 'elevator'],
  radar: ['Suspense', 'indore'],
  midnight: ['After hours', 'vocal'],
  besties: ['Besties', 'carefree'],
  rally: ['Hype', 'unity'],
  dealers: ['Playful', 'monkeys'],
  ghost: ['Drama', 'elevator'],
  autopsy: ['Drama', 'satie'],
  close: ['Besties', 'vocal'],
  groups: ['Playful', 'duck'],
  stories: ['Besties', 'carefree'],
  map: ['After hours', 'satie'],
  zodiac: ['Suspense', 'sneaky'],
  twist: ['Drama', 'indore'],
  awards: ['Hype', 'jalandhar'],
  finale: ['Hype', 'unity'],
  credits: ['Besties', 'vocal'],
}
const backup: Record<Mood, string[]> = {
  Hype: ['unity', 'jalandhar', 'indore', 'carefree'],
  Playful: ['monkeys', 'duck', 'elevator', 'weasel'],
  Suspense: ['sneaky', 'weasel', 'indore', 'elevator'],
  'After hours': ['vocal', 'satie', 'carefree', 'elevator'],
  Besties: ['carefree', 'vocal', 'jalandhar', 'unity'],
  Drama: ['indore', 'satie', 'elevator', 'sneaky'],
}
export function pool(id: string, language: Language) {
  const [mood, first] = scenes[id] ?? ['Hype', 'unity']
  const localized =
    language === 'Hindi' && id === 'cover'
      ? 'jalandhar'
      : language === 'Hindi' && id === 'numbers'
        ? 'unity'
        : first
  const ids = [localized, ...backup[mood]].map((k) =>
    k === 'vocal' ? (language === 'Hindi' ? 'binbataye' : 'school') : k,
  )
  return [...new Set(ids)].map((k) => catalog.find((t) => t.id === k)!)
}
export function pick(tracks: Track[], recent: string[], avoid = new Set<string>()) {
  const options = tracks.filter((t) => !avoid.has(t.id))
  return (
    options.find((t) => !recent.includes(t.id)) ?? options.find((t) => t.id !== recent[0]) ?? options[0]
  )
}
