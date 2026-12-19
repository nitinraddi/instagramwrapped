import {
  box,
  canvas,
  coverArt,
  coverTitle,
  dot,
  glow,
  label,
  line,
  logo,
  noise,
  star,
  tau,
  white,
  type C,
} from './art'
import type { Slide } from '../slides/model'
import { scene, fireworks, resting } from './motion'
import { special } from './special'
export const hue = (h: number, l = 55) => 'hsl(' + h + ' 94% ' + l + '%)'
export function background(s: Slide, width = 675) {
  const c = canvas(width)
  if (s.id === 'cover') coverArt(c)
  else {
    const g = c.createLinearGradient(0, 0, 940, 1920)
    g.addColorStop(0, hue(s.hue, 13))
    g.addColorStop(0.63, hue(s.hue + 24, 32))
    g.addColorStop(1, hue(s.hue + 75, 15))
    box(c, 0, 0, 1080, 1920, 0, g)
    const hex = (h: number) => {
      c.fillStyle = hue(h)
      return String(c.fillStyle)
    }
    glow(c, 1140, 760, 920, hex(s.hue + 55) + 'bd')
    glow(c, 25, 1390, 650, hex(s.hue - 35) + '90')
    for (let i = 0; i < 70; i++) dot(c, (i * 587) % 1080, (i * 137) % 1920, 1 + (i % 3), '#ffffff60')
    noise(c)
  }
  return c.canvas
}
export const fmt = (v: number | string) => (typeof v === 'number' ? v.toLocaleString('en-US') : v)
export function row(
  c: C,
  key: string,
  v: string | number,
  y: number,
  i: number,
  accent: string,
  number = true,
) {
  box(c, 72, y - 62, 936, 122, 39, '#0a061a7d')
  if (number) label(c, '0' + (i + 1), 138, y, 36, 75, accent)
  label(c, key, number ? 209 : 122, y, 49, number ? 522 : 560, white, 700, 'DM Sans Variable', 'left')
  label(c, fmt(v), 956, y, 53, 245, white, 900, 'DM Sans Variable', 'right')
}
export function renderer(s: Slide, width = 675) {
  const bg = background(s, width),
    draw = special(s)
  return (c: C, time: number, tilt = 0, selected = -1, motion = resting()) => {
    const p = Math.min(1, time * 1.2),
      a = 1 - Math.pow(1 - p, 3),
      b = 1 - Math.exp(-7 * p) * Math.cos(8 * p)
    const accent = hue(s.hue + 135, 80)
    c.save()
    c.resetTransform()
    c.scale(c.canvas.width / 1080, c.canvas.height / 1920)
    scene(c, s, time, tilt, motion, bg)
    const pulse = motion.beat
    const kick = motion.tap ? Math.sin(Math.min(1, motion.age * 2.5) * Math.PI) * 0.08 : 0
    logo(c, 91, 144, 66)
    label(c, s.title, 150, 144, 45, 670, white, 750, 'DM Sans Variable', 'left')
    label(
      c,
      s.chapter === 2 ? 'FOR FUN · 02' : '01 / 02',
      1003,
      144,
      36,
      255,
      white,
      700,
      'Space Grotesk Variable',
      'right',
      0.03,
    )
    c.globalAlpha = a
    if (s.id === 'cover') {
      const reveal = Math.min(1, Math.max(0, (time - 0.28) / 0.66))
      const ease = 1 - (1 - reveal) ** 3
      if (ease < 1) {
        c.globalAlpha = 1 - ease
        logo(c, 540, 946 - ease * 281, 390 - 246 * ease)
      }
      c.globalAlpha = ease
      c.save()
      c.translate(540 + tilt * 38, 960 + Math.sin(time * 2.1) * 25)
      c.rotate(0.029 * Math.sin(time * 1.5) + tilt * 0.055)
      c.translate(-540, -960)
      coverTitle(c, b * (1 + 0.043 * pulse + kick), String(s.value))
      c.restore()
      fireworks(c, motion, accent)
      c.restore()
      return
    }
    c.save()
    c.translate(540, 347 + Math.sin(time * 2.2) * 9)
    const scale = 1 + pulse * 0.032 + kick * 0.39
    c.scale(scale, scale)
    c.translate(-540, -347)
    const title = s.headline.split(' ')
    if (s.headline.length > 24) {
      let n = 1
      while (n < title.length - 1 && title.slice(0, n).join(' ').length < s.headline.length / 2 - 2) n++
      label(c, title.slice(0, n).join(' '), 540, 302 + (1 - a) * 100, 85, 944)
      label(c, title.slice(n).join(' '), 540, 393 + (1 - a) * 100, 85, 944)
    } else label(c, s.headline, 540, 343 + (1 - a) * 100, 94, 940)
    c.restore()
    const val = typeof s.value === 'number' ? fmt(Math.round(s.value * Math.min(1, b))) : s.value
    function big(y = 675, size = 238) {
      label(
        c,
        val,
        540 + tilt * 17,
        y + Math.sin(time * 2) * 13,
        size * b * (1 + pulse * 0.056 + kick),
        930,
        white,
        Math.round(600 + 300 * a),
      )
    }
    function detail(y = 839) {
      label(c, s.detail, 540, y, 51, 943, white, 650)
    }
    const rows = (y = 975, limit = 5) =>
      s.rows.slice(0, limit).forEach(([key, v], i) => {
        c.save()
        c.translate(
          14 * Math.sin(time * 2 - i * 0.87) + tilt * 14,
          (1 - a) * (i + 1) * 57 + 5 * Math.cos(time * 2 - i),
        )
        row(c, key, v, y + i * 145, i, accent)
        c.restore()
      })
    const max = Math.max(1, ...s.series)
    switch (s.art) {
      case 'numbers':
        big(687, 309)
        detail(876)
        s.rows.forEach(([k, v], i) => {
          c.save()
          c.translate(302 + (i % 2) * 476, 1120 + Math.floor(i / 2) * 330)
          c.translate(tilt * 27, Math.sin(time * 2 + i) * 16)
          c.rotate((i % 2 ? 1 : -1) * 0.045 * b + 0.06 * Math.sin(time * 2.2 + i))
          c.scale(a, a)
          box(c, -221, -150, 442, 300, 50, i % 3 === 0 ? accent : '#181037cf')
          const color = i % 3 === 0 ? '#140622' : white
          label(c, fmt(v), 0, -27, 112, 399, color, 900)
          label(c, k, 0, 73, 44, 390, color, 650)
          c.restore()
        })
        break
      case 'orbit':
        for (let i = 0; i < 24; i++) {
          const angle = (i * tau) / 24 - Math.PI / 2 + time * 0.36,
            r = 380 + 30 * Math.sin(time * 3 + i * 0.61) + pulse * 20
          const x = 540 + Math.cos(angle) * r,
            y = 911 + Math.sin(angle) * r,
            sz = 9 + (38 * s.series[i]) / max
          if (s.series[i] === max) glow(c, x, y, 150, '#ffaf29')
          dot(c, x, y, sz * a, s.series[i] === max ? '#ffef85' : accent)
        }
        big(880, 173)
        detail(1452)
        rows(1570, 2)
        break
      case 'clock': {
        const night = s.series[0] < 6 || s.series[0] > 18
        glow(c, 540, 893, 523, night ? '#8663ff' : '#ff8f32')
        dot(c, 540, 893, 293 * b, night ? '#fff7cd' : '#ffef85')
        if (night) dot(c, 650, 782, 251 * b, '#332395')
        for (let i = 0; i < 16; i++) {
          const x = 540 + Math.cos(i * 1.8) * 441
          star(c, x, 927 + Math.sin(i * 1.8) * 370, 14 + 9 * Math.sin(i + time))
        }
        big(1440, 158)
        detail(1625)
        break
      }
      case 'comet':
        big(680, 260)
        detail(855)
        s.series.forEach((v, i) => {
          const x = 119 + (i % 21) * 42,
            y = 1024 + Math.floor(i / 21) * 32
          dot(c, x, y, 11, v && i < a * 365 ? accent : '#ffffff35')
        })
        rows(1695, 1)
        break
      default:
        if (!draw({ c, s, time, a, b, big, detail, rows, accent, tilt, selected, motion })) {
          big()
          detail()
          rows()
        }
    }
    fireworks(c, motion, accent)
    if (s.tone) label(c, s.tone, 540, 1762, 43, 923, white, 600)
    c.restore()
  }
}
