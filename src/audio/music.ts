import { useEffect, useRef, useState } from 'react'
import { automatic, type MusicLanguage } from '../metrics/language'
import type { Stats } from '../metrics'
import { catalog, pick, pool, type Track } from './playlist'
import { prepareAudio, releaseAudio } from './context'

type Voice = { source: AudioBufferSourceNode; gain: GainNode; start: number }

class Mixer {
  analyser: AnalyserNode
  master: GainNode
  bins = new Uint8Array(128)
  buffers = new Map<string, AudioBuffer>()
  failed = new Set<string>()
  controller = new AbortController()
  voice?: Voice
  offset = 0
  level = 0
  wanted?: Track
  active = false
  muted = false
  get playing() {
    return !!this.voice && !this.muted && this.ctx.state === 'running'
  }

  constructor(
    readonly ctx: AudioContext,
    readonly next: () => void,
  ) {
    this.analyser = ctx.createAnalyser()
    this.master = ctx.createGain()
    this.analyser.fftSize = 256
    this.analyser.smoothingTimeConstant = 0.42
    this.analyser.connect(this.master)
    this.master.gain.value = 0.55
    this.master.connect(ctx.destination)
    // Always request the same local bank, independent of language and story content.
    for (const song of catalog) void this.load(song)
  }
  async load(song: Track) {
    try {
      const res = await fetch(song.file, { signal: this.controller.signal })
      if (!res.ok) throw Error('Unavailable audio')
      const buffer = await this.ctx.decodeAudioData(await res.arrayBuffer())
      if (this.controller.signal.aborted) return
      this.buffers.set(song.id, buffer)
      if (this.wanted === song) this.start()
    } catch {
      if (this.controller.signal.aborted) return
      this.failed.add(song.id)
      if (this.wanted === song) this.next()
    }
  }
  mute(value: boolean) {
    this.muted = value
    this.master.gain.setTargetAtTime(value ? 0 : 0.55, this.ctx.currentTime, 0.012)
  }
  stop(fade: number) {
    const previous = this.voice
    if (!previous) return
    this.voice = undefined
    const now = this.ctx.currentTime
    const param = previous.gain.gain
    const value = param.value
    param.cancelScheduledValues(now)
    param.setValueAtTime(value, now)
    param.linearRampToValueAtTime(0, now + fade)
    previous.source.stop(now + fade)
  }
  select(song: Track) {
    this.wanted = song
    this.offset = 0
    this.stop(0.24)
    this.start()
  }
  sync(active: boolean) {
    this.active = active
    if (!active) {
      if (this.voice) this.offset = Math.max(0, this.ctx.currentTime - this.voice.start)
      this.stop(0.03)
      this.level = 0
    } else this.start()
  }
  start() {
    if (!this.active || this.voice || !this.wanted || this.ctx.state !== 'running') return
    const buffer = this.buffers.get(this.wanted.id)
    if (!buffer) return
    if (this.offset >= buffer.duration - 0.1) {
      this.next()
      return
    }
    const source = this.ctx.createBufferSource(),
      gain = this.ctx.createGain(),
      now = this.ctx.currentTime
    source.buffer = buffer
    source.connect(gain)
    gain.connect(this.analyser)
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(1, now + 0.16)
    this.voice = { source, gain, start: now - this.offset }
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
      if (this.voice?.source === source) {
        this.voice = undefined
        this.next()
      }
    }
    source.start(now, this.offset)
  }
  tick() {
    if (!this.active || !this.voice) return
    if (this.ctx.currentTime - this.voice.start >= this.voice.source.buffer!.duration - 0.3) this.next()
  }
  beat() {
    if (!this.playing) return 0
    this.analyser.getByteFrequencyData(this.bins)
    const peak = (this.bins[1] * 2 + this.bins[2] + this.bins[3]) / 1020
    this.level = Math.max(this.level * 0.88, peak ** 3)
    return this.level
  }
  pop(i: number, soft = false) {
    const now = this.ctx.currentTime,
      osc = this.ctx.createOscillator(),
      gain = this.ctx.createGain()
    osc.frequency.setValueAtTime([510, 640, 765, 962, 1140][i % 5], now)
    osc.frequency.exponentialRampToValueAtTime(175, now + 0.14)
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(soft ? 0.036 : 0.09, now + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18)
    osc.connect(gain)
    gain.connect(this.master)
    osc.start(now)
    osc.stop(now + 0.2)
  }

  dispose() {
    this.active = false
    this.controller.abort()
    this.stop(0)
    this.buffers.clear()
    releaseAudio(this.ctx)
  }
}

export function useSoundtrack(data: Stats, stopped: boolean, id: string, preference: MusicLanguage) {
  const lang = preference === 'Auto' ? automatic(data.languages) : preference
  const language = useRef(lang)
  const mixer = useRef<Mixer | null>(null)
  const [muted, setMuted] = useState(false)
  const [song, setSong] = useState(() => pool(id, lang)[0])
  const history = useRef<string[]>([])
  const scene = useRef(id)
  scene.current = id
  const paused = useRef(stopped)
  paused.current = stopped

  function rotate(switched = false) {
    const m = mixer.current
    if (!m) return
    const candidates = pool(scene.current, language.current)
    const vocal =
      switched && m.wanted?.lang
        ? candidates.find((t) => t.lang === language.current && !m.failed.has(t.id))
        : undefined
    const track = vocal ?? pick(candidates, switched ? [] : history.current, m.failed)
    if (!track) return
    if (switched && track === m.wanted) return
    history.current = [track.id, ...history.current.slice(0, 2)]
    setSong(track)
    m.select(track)
  }
  useEffect(() => {
    const ctx = prepareAudio()
    if (!ctx) return
    const m = (mixer.current = new Mixer(ctx, rotate))
    const retry = () => {
      if (ctx.state !== 'running') void ctx.resume().catch(() => {})
    }
    const sync = () => m.sync(!paused.current && !document.hidden)
    const timer = window.setInterval(() => m.tick(), 60)
    ctx.addEventListener('statechange', sync)
    document.addEventListener('pointerup', retry, true)
    document.addEventListener('keydown', retry, true)
    document.addEventListener('visibilitychange', sync)
    return () => {
      window.clearInterval(timer)
      ctx.removeEventListener('statechange', sync)
      document.removeEventListener('pointerup', retry, true)
      document.removeEventListener('keydown', retry, true)
      document.removeEventListener('visibilitychange', sync)
      mixer.current = null
      m.dispose()
    }
  }, [data])
  useEffect(() => {
    const switched = language.current !== lang
    language.current = lang
    rotate(switched)
  }, [id, data, lang])
  useEffect(() => {
    mixer.current?.sync(!stopped && !document.hidden)
  }, [stopped, data])
  useEffect(() => {
    mixer.current?.mute(muted)
  }, [muted, data])
  return { song, on: !muted, toggle: () => setMuted((v) => !v), mixer }
}
