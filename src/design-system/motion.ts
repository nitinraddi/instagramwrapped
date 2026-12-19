import { dot, glow, line, star, tau, type C } from './art'
import type { Slide } from '../slides/model'
export type Motion = {
  hidden?: boolean
  beat: number
  tap: number
  age: number
  x: number
  y: number
  targets: { x: number; y: number; r: number }[]
}
export const resting = (): Motion => ({ beat: 0, tap: 0, age: 10, x: 540, y: 970, targets: [] })
export function scene(c: C, s: Slide, t: number, tilt: number, m: Motion, bg: HTMLCanvasElement) {
  const beat = m.beat
  const swell = Math.sin(t * 1.8) * 0.5 + 0.5
  const pad = 58 + 30 * swell + beat * 53
  c.drawImage(bg, -pad + tilt * 37, -pad + Math.cos(t) * 24, 1080 + pad * 2, 1920 + pad * 2)
  c.save()
  c.globalCompositeOperation = 'screen'
  glow(c, 540 + 570 * Math.sin(t * 0.86), 910 + 635 * Math.cos(t * 0.62), 570 + beat * 230, '#e43cbe44')
  glow(c, 540 + 509 * Math.cos(t * 0.51), 890 + 694 * Math.sin(t * 0.76), 512, '#4945fd70')
  if (s.id !== 'cover') {
    c.lineWidth = 3
    for (let i = 0; i < 9; i++) {
      const y = 1160 + 475 * Math.sin(t * 0.76 + i * 0.064 + s.hue)
      c.beginPath()
      c.moveTo(-50, y + 320 + i * 33)
      c.bezierCurveTo(
        470 + tilt * 95,
        335 + i * 40 + 195 * Math.sin(t),
        670,
        1840 - i * 26,
        1130,
        1920 - y + i * 28,
      )
      c.strokeStyle = i % 3 === 0 ? '#ffb7e32d' : '#ffffff15'
      c.stroke()
    }
  }
  for (let i = 0; i < 37; i++) {
    const p = (i * 137 + t * (29 + (i % 6) * 15)) % 2040
    const x = ((i * 347) % 1080) + 36 * Math.sin(i + t * 1.3) + tilt * (i % 6) * 14
    const y = 1980 - p
    const z = (1 + Math.sin(i * 0.9 + t * 3.4)) * 0.45 + beat
    if (i % 4 === 0) star(c, x, y, 8 + z * 18, '#fff8deae')
    else dot(c, x, y, 2 + z * 3, '#ffffff88')
  }
  c.restore()
}
export function fireworks(c: C, m: Motion, accent: string) {
  if (m.age >= 0.9 || !m.tap) return
  const p = m.age / 0.9,
    e = 1 - (1 - p) ** 3
  c.save()
  c.globalAlpha = (1 - p) ** 1.5
  c.beginPath()
  c.arc(m.x, m.y, 34 + 310 * e, 0, tau)
  c.strokeStyle = '#ffffff88'
  c.lineWidth = 10 * (1 - p)
  c.stroke()
  for (let i = 0; i < 28; i++) {
    const r = 65 + e * (170 + ((i * 59) % 380)),
      a = i * 2.4 + m.tap
    const x = m.x + Math.cos(a) * r,
      y = m.y + Math.sin(a) * r + 300 * p * p
    const color = ['#ff7699', accent, '#ffdf7e', '#fff'][i % 4]
    if (i % 3) line(c, x, y, x + Math.cos(a) * 40, y + Math.sin(a) * 40, 10, color)
    else star(c, x, y, 38, color)
  }
  c.restore()
}
