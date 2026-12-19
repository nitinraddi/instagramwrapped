import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import {
  X,
  Sparkles,
  Volume2,
  VolumeX,
  Download,
  Pause,
  Play,
  ChevronLeft,
  ChevronRight,
  Info,
  Settings2,
  LayoutGrid,
  MinusCircle,
  CheckCircle2,
} from 'lucide-react'
import { factories } from './slides'
import { compose, type Options } from './slides/model'
import { renderer } from './design-system/render'
import { useSoundtrack } from './audio/music'
import { resting } from './design-system/motion'
import { friendsCards } from './design-system/friends'
import { light } from './design-system/light'
import { Dialog } from './Controls'
import { Compare } from './Compare'
import { images, video, videoType } from './export'
import type { Stats } from './metrics'
import type { MusicLanguage } from './metrics/language'
type Props = {
  data: Stats
  musicLanguage: MusicLanguage
  options: Options
  exit: () => void
  settings: () => void
  modal: boolean
  sample: boolean
}
export default function Player({ data, musicLanguage, options, exit, settings, modal, sample }: Props) {
  const deck = useMemo(() => compose(data, options, factories), [data, options])
  const reduced = !!useReducedMotion()
  const [id, go] = useState('cover'),
    [pause, setPause] = useState(reduced),
    [held, hold] = useState(false)
  const [panel, open] = useState<'Slides' | 'Export' | 'How it works' | 'Compare' | null>(null)
  const [exclude, omit] = useState<string[]>([]),
    [contact, select] = useState(0)
  const index = Math.max(
      0,
      deck.findIndex((s) => s.id === id),
    ),
    s = deck[index],
    included = deck.filter((d) => !exclude.includes(d.id))
  const screen = useRef<HTMLCanvasElement>(null),
    ambient = useRef<HTMLCanvasElement>(null),
    segment = useRef<HTMLElement>(null)
  const gesture = useRef({ x: 0, y: 0, t: 0 }),
    tilt = useRef(0)
  const stopped = pause || held || modal || !!panel
  const music = useSoundtrack(data, stopped, s.id, musicLanguage)
  const reelAction =
    s.id === 'taste'
      ? s.art === 'topics'
        ? 'Next topic'
        : s.art === 'creators'
          ? 'Next creator'
          : 'Next action'
      : s.id === 'reels'
        ? 'Next busiest hour'
        : ''
  const cycle =
    !!reelAction || friendsCards.includes(s.id) || s.id === 'constellation' || s.id === 'map'
  const action =
    cycle && s.rows.length > 1
      ? reelAction || 'Next friend'
      : s.id === 'rain'
        ? 'Toss emoji'
        : s.id === 'cover'
          ? 'Tap for sparks'
          : 'Remix'
  const quiz = s.id === 'midnight' && s.rows.length >= 3 && s.rows[0][1] !== s.rows[1][1]
  const [guess, answer] = useState<string | null>(null)
  const guessing = quiz && guess === null
  const choices = quiz
    ? s.rows
        .slice(0, 3)
        .map(([name]) => name)
        .sort((a, b) => a.localeCompare(b))
    : []
  const holdTimer = useRef(0)
  useEffect(() => () => clearTimeout(holdTimer.current), [])
  const fx = useRef(resting()),
    current = useRef(0)
  current.current = contact
  const frozen = useRef(stopped)
  frozen.current = stopped
  const paused = useRef(pause)
  paused.current = pause
  const [progress, setProgress] = useState(-1),
    [error, fail] = useState(''),
    task = useRef<AbortController | null>(null)
  const info =
    s.note ||
    'Calculated from the available 2026 records in ' +
      data.zone +
      '. Only activity included in your export can be counted. ' +
      (s.chapter === 2
        ? 'These are fun estimates from activity patterns, not facts about anyone’s feelings or intentions.'
        : '')
  function move(n: number) {
    if (index + n >= deck.length) {
      open('Export')
      setPause(true)
      return
    }
    go(deck[Math.max(0, index + n)].id)
    select(0)
  }
  function toggle(key: string) {
    omit((v) => (v.includes(key) ? v.filter((x) => x !== key) : [...v, key]))
  }
  function interact(x = 540, y = 920, target?: number) {
    const m = fx.current
    if (m.hidden) {
      m.hidden = false
      answer(target === undefined ? '' : s.rows[target][0])
      target = 0
    }
    m.x = x
    m.y = y
    m.age = reduced ? 10 : 0
    m.tap++
    if (cycle && s.rows.length) select(target ?? (contact + 1) % s.rows.length)
    if (music.on && !pause) music.mixer.current?.pop(m.tap)
  }
  useEffect(() => light(ambient.current!, s.hue, reduced), [s, reduced])
  useEffect(() => {
    const el = screen.current!,
      c = el.getContext('2d')!,
      draw = renderer(s, el.width)
    const m = (fx.current = resting())
    m.hidden = quiz
    answer(null)
    let lastTap = 0,
      lastBeat = 0
    const state = { time: reduced ? 4 : 0 },
      bar = segment.current!
    const tween = gsap.to(state, { time: 86400, duration: 86400, ease: 'none', paused: true })
    let previous = performance.now(),
      elapsed = 0,
      raf = 0,
      lastTilt = 0
    function frame(now: number) {
      const dt = Math.min(0.09, (now - previous) / 1000)
      previous = now
      const tapped = lastTap !== m.tap
      if (tapped) {
        lastTap = m.tap
        elapsed = Math.min(elapsed, 3)
        if (!cycle && !['rain', 'cover'].includes(s.id) && !reduced && !frozen.current) tween.time(0.09)
        if (reduced || frozen.current) draw(c, 4, 0, current.current, m)
      }
      if (!frozen.current && m.hidden && elapsed >= 3.8) {
        m.hidden = false
        answer('')
        m.tap++
        m.age = reduced ? 10 : 0
        if (reduced) draw(c, 4, 0, 0, m)
      }
      if (!frozen.current) {
        elapsed += dt
        bar.style.transform = 'scaleX(' + Math.min(1, elapsed / 7) + ')'
      }
      if (!reduced && paused.current && state.time < 1) {
        tween.time(3)
        draw(c, 3, 0, current.current, m)
      }
      if (!reduced && !frozen.current) {
        tween.time(state.time + dt)
        m.age += dt
        const mixer = music.mixer.current
        m.beat = mixer?.beat() || 0
        // Match the lock-screen bubbles, paddle hits and twin collisions to their visual clocks.
        const event = Math.floor(
          state.time * ({ burst: 2.1, rally: 1.58, twins: 2.7 / Math.PI }[s.id] ?? 0),
        )
        if (event !== lastBeat) {
          if (mixer?.playing) mixer.pop(event + (s.id === 'rally' ? 1 : 3), true)
          lastBeat = event
        }
        lastTilt += (tilt.current - lastTilt) * 0.1
        draw(c, state.time, lastTilt, current.current, m)
      }
      if (elapsed >= 7) {
        move(1)
        elapsed = 0
      }
      raf = requestAnimationFrame(frame)
    }
    draw(c, stopped || reduced ? 4 : 0, 0, current.current, m)
    if (stopped && !reduced) tween.time(4)
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      tween.kill()
    }
  }, [s, reduced])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (panel || modal || e.target instanceof HTMLSelectElement) return
      if (e.key === 'ArrowRight') move(1)
      if (e.key === 'ArrowLeft') move(-1)
      if (e.key === 'Escape') exit()
      if (e.key.toLowerCase() === 'r') interact()
      if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault()
        setPause((v) => !v)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  function end(e: PointerEvent<HTMLCanvasElement>) {
    clearTimeout(holdTimer.current)
    hold(false)
    const { x, y, t } = gesture.current,
      dx = e.clientX - x,
      dy = e.clientY - y
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 40)
      move((Math.abs(dx) > Math.abs(dy) ? dx : dy) < 0 ? 1 : -1)
    else if (performance.now() - t < 330) {
      const rect = e.currentTarget.getBoundingClientRect()
      const tx = ((x - rect.left) * 1080) / rect.width,
        ty = ((y - rect.top) * 1920) / rect.height
      const target = fx.current.targets.findIndex((p) => Math.hypot(p.x - tx, p.y - ty) < p.r + 12)
      if (target >= 0) return interact(tx, ty, target)
      const center = cycle || s.id === 'rain' ? 0.75 : 0.61
      if (tx > 1080 * (1 - center) && tx < 1080 * center) return interact(tx, ty)
      move(tx < 540 ? -1 : 1)
    }
  }
  async function start(type: 'png' | 'zip' | 'video') {
    const ctl = new AbortController()
    task.current = ctl
    setProgress(0)
    fail('')
    try {
      if (type === 'video') await video(included, ctl.signal, setProgress, reduced)
      else
        await images(type === 'png' ? [s] : included, ctl.signal, setProgress, type === 'png', contact)
    } catch (e) {
      if (!ctl.signal.aborted) fail(e instanceof Error ? e.message : 'Could not save')
    } finally {
      setProgress(-1)
      task.current = null
    }
  }
  return (
    <main className="player">
      <canvas ref={ambient} width={410} height={230} className="ambience" aria-hidden />
      <div className="tools flex items-center justify-between">
        <button className="round" onClick={exit} aria-label="Back to home">
          <X />
        </button>
        <button className="counter" onClick={() => open('Slides')}>
          <LayoutGrid size={17} />
          {sample ? 'Demo · ' : ''}
          {index + 1} / {deck.length}
        </button>
        <button aria-label={pause ? 'Play' : 'Pause'} onClick={() => setPause(!pause)}>
          {pause ? <Play /> : <Pause />}
        </button>
        <button aria-label={music.on ? 'Mute' : 'Unmute'} onClick={music.toggle}>
          {music.on ? <Volume2 /> : <VolumeX />}
        </button>
        <button aria-label="Settings" onClick={settings}>
          <Settings2 />
        </button>
        <button aria-label="Export" onClick={() => open('Export')}>
          <Download />
        </button>
      </div>
      <section className="theater">
        <button
          className="round arrow"
          aria-label="Previous slide"
          onClick={() => move(-1)}
          disabled={!index}
        >
          <ChevronLeft />
        </button>
        <div className="phone" aria-label="Instagram Wrapped story">
          <div className="progress">
            {deck.map((d, i) => (
              <button
                key={d.id}
                aria-label={'Go to ' + d.title}
                onClick={() => {
                  go(d.id)
                  select(0)
                }}
              >
                <span>
                  <i
                    ref={i === index ? segment : null}
                    style={{ transform: 'scaleX(' + (i < index ? 1 : 0) + ')' }}
                  />
                </span>
              </button>
            ))}
          </div>
          <motion.canvas
            key={s.id}
            ref={screen}
            width="810"
            height="1440"
            initial={reduced ? false : { opacity: 0.55, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.32 }}
            aria-label={s.title}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              gesture.current = { x: e.clientX, y: e.clientY, t: performance.now() }
              holdTimer.current = window.setTimeout(() => hold(true), 220)
            }}
            onPointerMove={(e) => {
              tilt.current =
                (2 * (e.clientX - e.currentTarget.getBoundingClientRect().left)) /
                  e.currentTarget.clientWidth -
                1
            }}
            onPointerUp={end}
            onPointerCancel={() => {
              clearTimeout(holdTimer.current)
              hold(false)
            }}
            onContextMenu={(e) => e.preventDefault()}
          />
          <div aria-live="polite" className="sr-only">
            {guessing
              ? s.title
              : [s.title, s.headline, s.value, s.detail, ...s.rows.flat(), s.tone].join(' · ')}
          </div>
          {guessing ? (
            <div className="guess" role="group" aria-label="Sleep thieves quiz">
              <strong>Who stayed up with you most?</strong>
              {choices.map((n) => (
                <button
                  key={n}
                  onClick={() =>
                    interact(
                      540,
                      1340,
                      s.rows.findIndex((r) => r[0] === n),
                    )
                  }
                >
                  {n}
                </button>
              ))}
            </div>
          ) : (
            s.id !== 'map' &&
            (!reelAction || s.rows.length > 1) &&
            (!reduced || cycle) && (
              <button
                onClick={() => {
                  if (quiz) answer('')
                  interact()
                }}
                className="remix"
              >
                <Sparkles size={14} />
                {action}
              </button>
            )
          )}
          {quiz && guess && contact === 0 && (
            <span role="status" className="verdict">
              {guess === s.rows[0][0] ? 'Called it! 🎯' : 'Plot twist! 👀'}
            </span>
          )}
          {cycle && !guessing && (
            <span aria-live="polite" className="sr-only">
              Selected {s.rows[contact]?.join(' · ')}
            </span>
          )}
          {s.id === 'map' && (
            <select
              aria-label="Explore contacts"
              className="mapselect"
              value={contact}
              onChange={(e) => {
                setPause(true)
                interact(540, 930, +e.target.value)
              }}
            >
              {s.rows.map(([n], i) => (
                <option key={i} value={i}>
                  {n}
                </option>
              ))}
            </select>
          )}
        </div>
        <button className="round arrow" aria-label="Next slide" onClick={() => move(1)}>
          <ChevronRight />
        </button>
      </section>
      <div className="foot flex items-center justify-between">
        <button onClick={() => open('How it works')}>
          <Info />
          {data.unknownDM || data.skipped ? 'Import notes' : 'How it works'}
        </button>
        <button onClick={() => toggle(s.id)}>
          {exclude.includes(s.id) ? (
            <>
              <CheckCircle2 />
              Add to export
            </>
          ) : (
            <>
              <MinusCircle />
              Remove from export
            </>
          )}
        </button>
      </div>
      {panel && (
        <Dialog
          title={panel}
          close={() => {
            task.current?.abort()
            open(null)
          }}
        >
          {panel === 'How it works' && (
            <>
              <h3>{s.title}</h3>
              <p>{info}</p>
              <p>
                {music.song.title} · {music.song.artist} ·{' '}
                <a href="/MUSIC.txt" target="_blank" rel="noreferrer">
                  Music credits
                </a>
              </p>
              {s.id === 'comments' && !options.hide && data.longComment && (
                <details>
                  <summary>Longest comment</summary>
                  <p className="break-words">{data.longComment}</p>
                </details>
              )}
              {(s.more || s.rows).length > 0 && (
                <details>
                  <summary>See the numbers</summary>
                  <dl className="evidence">
                    {(s.more || s.rows).slice(0, 500).map(([k, v], i) => (
                      <div key={i}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              )}
              {data.unknownDM > 0 && (
                <p>
                  {data.unknownDM} messages skipped because the owner was ambiguous. Enter your DM name
                  in import settings and reimport.
                </p>
              )}
              {data.skipped > 0 && <p>{data.skipped} unreadable files. Totals may be partial.</p>}
              <p>
                Tap the center or press R to interact. Tap either side, swipe or use arrow keys to move.
                Hold to pause. Space toggles playback.
              </p>
            </>
          )}
          {panel === 'Slides' && (
            <>
              <p>Jump to a slide or untick it to leave it out of your export.</p>
              {deck.map((d, i) => (
                <div className="pick" key={d.id}>
                  <button
                    onClick={() => {
                      select(0)
                      go(d.id)
                      open(null)
                    }}
                  >
                    {i + 1}. {d.title}
                  </button>
                  <input
                    type="checkbox"
                    aria-label={'Include ' + d.title}
                    checked={!exclude.includes(d.id)}
                    onChange={() => toggle(d.id)}
                  />
                </div>
              ))}
            </>
          )}
          {panel === 'Compare' && <Compare data={data} />}
          {panel === 'Export' && (
            <>
              <p>
                {included.length} of {deck.length} slides selected · 1080 × 1920
              </p>
              {progress >= 0 ? (
                <>
                  <progress max={1} value={progress} />
                  <p>Rendering {Math.floor(progress * 100)}% · Keep this tab visible.</p>
                  <button className="sub" onClick={() => task.current?.abort()}>
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button className="action" disabled={!included.length} onClick={() => start('zip')}>
                    Save selected PNGs · ZIP
                  </button>
                  <button
                    className="sub"
                    disabled={!included.length || !videoType()}
                    onClick={() => start('video')}
                  >
                    Save story · {videoType().includes('mp4') ? 'MP4' : 'WebM'}
                  </button>
                  <button
                    className="sub"
                    disabled={exclude.includes(s.id)}
                    onClick={() => start('png')}
                  >
                    Save this slide · PNG
                  </button>
                  <p>
                    {videoType()
                      ? 'Video records silently in real time, 4.5 seconds per slide.'
                      : 'Video is unavailable in this browser.'}
                  </p>
                  <button className="sub" onClick={() => open('Slides')}>
                    Choose slides
                  </button>
                  <button className="sub" onClick={() => open('Compare')}>
                    Compare with a friend
                  </button>
                  <button
                    className="sub"
                    onClick={() => {
                      go('cover')
                      open(null)
                      setPause(false)
                    }}
                  >
                    Replay
                  </button>
                </>
              )}
              {error && <p role="alert">{error}</p>}
            </>
          )}
        </Dialog>
      )}
    </main>
  )
}
