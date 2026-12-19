import { BlobReader, ZipReader, configure } from '@zip.js/zip.js'
import { aggregate } from '../metrics'
import { reelTopic } from '../metrics/reels'
import { repair, timestamp, type Action, type Kind, type Profile } from './schema'
import { aiPath, metaAI } from './exclusions'
import { records } from './records'
configure({ useWebWorkers: false })
type Source = { path: string; open: () => ReadableStream<Uint8Array> }
export type RequestData = { files: File[]; zone: string; owner?: string; paths?: string[] }
type Report = (stage: string, progress: number) => void
const str = (s: unknown) => (typeof s === 'string' ? repair(s).trim() : '')
const reelLink = (s: unknown) =>
  /^(?:https?:\/\/(?:[\w-]+\.)*instagram\.com)?\/(?:share\/)?reels?\/[\w-]+/i.test(str(s))
// Only untrusted, version-dependent JSON dictionaries use dynamic fields.
type Raw = Record<string, any>
function fields(row: Raw) {
  const map: Raw = {}
  for (const [k, v] of Object.entries(row.string_map_data || {})) map[k.toLowerCase()] = v
  for (const item of row.label_values || []) {
    if (item.label) map[str(item.label).toLowerCase()] = item
    if (item.title === 'Owner')
      for (const x of item.dict?.[0]?.dict || []) map[str(x.label).toLowerCase()] = x
  }
  return map
}
const fileName = (path: string) =>
  path
    .split('/')
    .pop()!
    .toLowerCase()
    .replace(/(_\d+)?\.json$/, '')
function classify(path: string): Kind | undefined {
  const f = fileName(path)
  if (/\/(threads|edits|past_instagram_insights)\//i.test('/' + path)) return
  if (f === 'message') return 'dm'
  if (f === 'followers') return 'follower'
  if (f === 'following') return 'follow'
  if (f.includes('unfollowed')) return 'unfollow'
  if (f.includes('close_friends')) return f.includes('remov') ? 'removed' : 'close'
  if (f.includes('search')) return 'search'
  if (f === 'posts_viewed') return 'view'
  if (f === 'videos_watched' || f === 'reels_watched') return 'watch'
  if (f.includes('saved_post') || f === 'saved' || f === 'saved_reels') return 'save'
  if (/^(posts|photos_and_videos|archived_posts)$/.test(f)) return 'post'
  if (f === 'reels') return 'reel'
  if (f === 'stories') return 'publishedStory'
  if (/stories_viewed/.test(f)) return
  if (
    /story_interactions|story_likes|story_replies|polls|quizzes|emoji_slider|story_responses/i.test(
      path,
    )
  )
    return 'story'
  if (/liked_posts|^likes|likes_received|post_likes|^liked_reels$/.test(f)) return 'like'
  if (/post_comments|comments_received|^comments$|reels_comments/.test(f)) return 'comment'
  if (/ads_viewed|ad_interests|advertiser_categories/.test(f)) return 'ad'
}
export function normalize(path: string, row: Raw, key = ''): Action | undefined {
  const kind = classify(path)
  if (!kind || !row || typeof row !== 'object') return
  const map = fields(row),
    f = fileName(path),
    item = row.string_list_data?.[0] || {},
    media = row.media?.[0] || {}
  const val = (...keys: string[]) => keys.map((k) => str(map[k]?.value)).find(Boolean) || ''
  const time = timestamp(
    row.creation_timestamp ||
      media.creation_timestamp ||
      map['update time']?.timestamp_value ||
      row.timestamp ||
      item.timestamp ||
      row.taken_at ||
      row.date ||
      map.time?.timestamp ||
      Object.values(map).find((x) => x.timestamp)?.timestamp,
  )
  let name =
    val('username', 'media owner', 'author', 'account', 'profile', 'actor', 'owner') ||
    str(row.username) ||
    str(row.actor) ||
    str(row.title) ||
    str(item.value)
  let text =
    val('comment', 'reaction', 'emoji', 'search query', 'search') || str(row.content) || str(row.text)
  let category = val('category', 'collection', 'topic', 'interest') || str(row.category)
  const incoming =
    /received|incoming|_on_your_|_to_your_|answers_to/.test(f + ' ' + key) || row.incoming === true
  if (kind === 'search') {
    text = text || str(item.value) || name
    name =
      (/account|user|profile/i.test(f + key) || text.startsWith('@')) && !text.startsWith('#')
        ? text.replace(/^@/, '')
        : ''
  }
  if (kind === 'story') {
    category = f.replaceAll('_', ' ')
    text = text || str(item.value)
  }
  if (kind === 'post' || kind === 'publishedStory' || kind === 'reel') {
    text = str(row.title) || str(media.title)
    name = ''
  }
  if (kind === 'save')
    category =
      category ||
      str(row.label_values?.find((x: Raw) => x.title === 'Hashtags')?.dict?.[0]?.dict?.[0]?.value)
  if (/^(❤️|👍|🔥|like)$/i.test(name)) name = ''
  const num = (n: unknown) => (n != null && n !== '' && Number.isFinite(+n) ? Number(n) : undefined)
  let reelInfo: Action['reelInfo']
  if (
    !incoming &&
    (kind === 'watch' || kind === 'save' || kind === 'like') &&
    (['reels_watched', 'liked_reels', 'saved_reels'].includes(f) ||
      /^reels?$/i.test(str(row.media_type) || val('media type')) ||
      [val('url'), map.url?.href, item.href, row.href, row.url, row.link, media.url].some(reelLink))
  ) {
    const tags = row.label_values?.find((x: Raw) => x.title === 'Hashtags')?.dict
    const keywords = Array.isArray(tags) ? tags.map((v: Raw) => str(v.dict?.[0]?.value)).join(' ') : ''
    const seconds = num(row.watch_time_seconds ?? map['watch time (seconds)']?.value)
    reelInfo = {
      creator: name,
      topic: reelTopic(category + ' ' + keywords + ' ' + (val('caption') || str(row.caption))),
      watchMs:
        num(row.watch_time_ms ?? map['watch time (ms)']?.value) ??
        (seconds == null ? undefined : seconds * 1000),
    }
  }
  return {
    kind,
    reelInfo,
    time,
    name,
    text,
    category,
    incoming,
    likes: num(row.likes_count ?? row.like_count ?? media.likes_count ?? map.likes?.value),
    comments: num(
      row.comments_count ?? row.comment_count ?? media.comments_count ?? map.comments?.value,
    ),
  }
}
export async function parse({ files, zone, owner, paths }: RequestData, report: Report = () => {}) {
  const sources: Source[] = [],
    archives: ZipReader<Blob>[] = []
  let handle = '',
    display = str(owner)
  function include(path: string, open: Source['open']) {
    if (aiPath(path) || !/\.json$/i.test(path) || /(__MACOSX|\/threads\/|\/edits\/)/i.test(path)) return
    if (classify(path) || /personal_information|profile_information/.test(fileName(path)))
      sources.push({ path, open })
  }
  report('Opening your archive', 0)
  for (const [i, file] of files.entries()) {
    handle ||= file.name.match(/^instagram-(.+?)-\d{4}-/)?.[1] || ''
    if (!file.name.toLowerCase().endsWith('.zip')) {
      include(paths?.[i] || file.webkitRelativePath || file.name, () => file.stream())
      continue
    }
    const zip = new ZipReader(new BlobReader(file))
    archives.push(zip)
    for await (const e of zip.getEntriesGenerator()) {
      if (e.directory) continue
      include(e.filename, () => {
        const pipe = new TransformStream<Uint8Array, Uint8Array>()
        void e
          .getData(pipe.writable, { useWebWorkers: false })
          .catch((err) => pipe.writable.abort(err).catch(() => {}))
        return pipe.readable
      })
    }
  }
  if (!sources.length)
    throw Error('No supported Instagram JSON files found. Choose a JSON export, not HTML.')
  const threads = sources.filter((s) => classify(s.path) === 'dm')
  // Identify the common participant across independent conversations.
  const shared = new Map<string, number>(),
    seen = new Set<string>()
  const names = new Map<string, string[]>()
  const thread = (p: string) => p.slice(0, p.lastIndexOf('/') + 1)
  let skipped = 0
  for (const s of sources.filter((s) => !classify(s.path))) {
    try {
      for await (const [, v] of records(s.open())) {
        if (!v || typeof v !== 'object') continue
        const m = fields(v)
        handle = str(m.username?.value) || handle
        display ||= str(m.name?.value)
      }
    } catch {
      skipped++
    }
  }
  report('Finding your conversations', 0.05)
  // Drain each stream even when we only need the header.
  if (!owner)
    for (const s of threads) {
      const id = thread(s.path)
      if (seen.has(id)) continue
      const list: string[] = []
      try {
        for await (const [key, v] of records(s.open()))
          if (key === 'participants') list.push(str((v as Raw).name))
      } catch {
        continue
      }
      if (list.length && !(list.length <= 2 && list.some(metaAI))) {
        seen.add(id)
        names.set(id, list)
        for (const n of new Set(list)) shared.set(n, (shared.get(n) || 0) + 1)
      }
      if (seen.size >= 6) break
    }
  const common = [...shared].filter(([, n]) => n === seen.size)
  if (!owner && common.length === 1 && seen.size > 1) display = common[0][0]
  const me = display || handle
  const profile: Profile = { year: 2026, zone, name: handle || me || '' }
  const agg = aggregate(profile)
  sources.sort(
    (a, b) =>
      thread(a.path).localeCompare(thread(b.path)) ||
      b.path.localeCompare(a.path, undefined, { numeric: true }),
  )
  let lastReport = 0
  for (const [i, s] of sources.entries()) {
    const k = classify(s.path)
    if (!k) continue
    if (Date.now() - lastReport > 90) {
      report(
        k === 'dm' ? 'Connecting your people' : 'Counting your moments',
        0.1 + (0.86 * i) / sources.length,
      )
      lastReport = Date.now()
    }
    agg.data.available[k] = 1
    try {
      if (k !== 'dm') {
        for await (const [key, v] of records(s.open())) {
          const a = normalize(s.path, v as Raw, key)
          if (a) agg.add(a)
        }
        continue
      }
      const list: string[] = [],
        msgs: Raw[] = []
      let title = ''
      for await (const [key, v] of records(s.open())) {
        if (key === 'participants') list.push(str((v as Raw).name))
        if (key === 'title') title = str(v)
        if (key === 'messages' && v && typeof v === 'object') {
          const m = v as Raw
          msgs.push({
            sender_name: m.sender_name,
            timestamp: m.timestamp,
            timestamp_ms: m.timestamp_ms,
            content: m.content,
            audio_files: m.audio_files?.length ? [1] : [],
            share: !!(m.share || m.reels),
            reelInfo:
              reelLink(m.share?.link) || m.reels?.length
                ? {
                    creator: str(m.share?.original_content_owner),
                    topic: reelTopic(str(m.share?.share_text)),
                  }
                : undefined,
            story: !!(m.story || m.story_share || m.replied_to_story),
            reactions: m.reactions,
            is_read: m.is_read,
            is_unsent: m.is_unsent,
          })
        }
      }
      const id = thread(s.path),
        participants = list.length ? list : names.get(id) || []
      if (metaAI(title) || (participants.length <= 2 && participants.some(metaAI))) continue
      if (list.length) names.set(id, list)
      const self = participants.find((n) => n === me) || participants.find((n) => n === handle)
      if (!self) {
        agg.data.unknownDM += msgs.length
        continue
      }
      const group = participants.length > 2,
        name = group
          ? title || participants.filter((n) => n !== self).join(', ')
          : participants.find((n) => n !== self)
      const at = (v: Raw) => timestamp(v.timestamp_ms || v.timestamp)
      for (const msg of msgs.sort((a, b) => at(a) - at(b))) {
        const sender = str(msg.sender_name)
        if (!sender || metaAI(sender) || !name || msg.is_unsent) continue
        const incoming = sender !== self
        agg.add({
          kind: 'dm',
          time: at(msg),
          name,
          group,
          incoming,
          text: str(msg.content),
          voice: !!msg.audio_files?.length,
          shared: !!(msg.share || msg.reels),
          reelInfo: msg.reelInfo,
          storyReply: !!(msg.story || msg.story_share || msg.replied_to_story),
          read: msg.is_read === true,
        })
        for (const r of msg.reactions || []) {
          if (!group && !metaAI(str(r.actor)) && str(r.actor) && str(r.actor) !== sender)
            agg.add({
              kind: 'reaction',
              time: timestamp(r.timestamp) || at(msg),
              name,
              incoming: str(r.actor) !== self,
              text: str(r.reaction),
            })
        }
      }
    } catch {
      skipped++
    }
  }
  await Promise.all(archives.map((z) => z.close()))
  agg.data.skipped = skipped
  report('Lighting up your year', 1)
  return agg.finish()
}
