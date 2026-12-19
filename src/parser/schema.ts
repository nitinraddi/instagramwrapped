export const kinds = [
  'like',
  'comment',
  'save',
  'story',
  'search',
  'view',
  'watch',
  'ad',
  'post',
  'reel',
  'publishedStory',
  'follow',
  'follower',
  'unfollow',
  'close',
  'removed',
  'dm',
  'reaction',
] as const
export type Kind = (typeof kinds)[number]
export interface Action {
  kind: Kind
  time: number
  name?: string
  text?: string
  incoming?: boolean
  group?: boolean
  shared?: boolean
  reelInfo?: { creator: string; topic: string; watchMs?: number }
  voice?: boolean
  storyReply?: boolean
  read?: boolean
  category?: string
  likes?: number
  comments?: number
}
export type Counts = Record<string, number>
export interface Profile {
  name: string
  zone: string
  year: number
}
export const counts = (): Counts => Object.create(null)
export function increment(dict: Counts, k: string, n = 1) {
  if (k) dict[k] = (dict[k] ?? 0) + n
}
export const ranked = (dict: Counts) =>
  Object.entries(dict).sort(([a, x], [b, y]) => y - x || a.localeCompare(b))
export function repair(s: string) {
  if (!/[\xc2-\xf4][\x80-\xbf]/.test(s)) return s
  return s.replace(
    /(?:[\xc2-\xdf][\x80-\xbf]|[\xe0-\xef][\x80-\xbf]{2}|[\xf0-\xf4][\x80-\xbf]{3})+/g,
    (m) => {
      try {
        return new TextDecoder('utf-8', { fatal: true }).decode(
          Uint8Array.from(m, (c) => c.charCodeAt(0)),
        )
      } catch {
        return m
      }
    },
  )
}
export function timestamp(v: unknown) {
  const t = Number(v)
  return Number.isFinite(t) ? (t < 1e11 ? t * 1000 : t) : Date.parse(String(v)) || 0
}
export function zoneDefault() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'
}
