import { box, dot, glow, label, line, star, tau, white } from './art'
import type { Frame } from './special'

export const friendsCards = ['burst', 'midnight', 'twins', 'rally']
export function friends({ c, s, time: t, selected, accent, a, motion: m }: Frame) {
  const index = Math.max(0, selected) % s.rows.length
  const [n, v] = s.rows[index]
  const beat = m.beat
  const jump = Math.sin(Math.min(1, m.age * 2) * Math.PI) * Math.exp(-m.age * 3)
  const ink = '#160b2d'
  c.save()
  c.translate(540, 955)
  c.scale(a * (1 + jump * 0.2), a * (1 + jump * 0.2))
  c.translate(-540, -955)
  switch (s.id) {
    case 'burst': {
      // Individual incoming bubbles keep climbing the lock screen.
      for (let i = 0; i < 6; i++) {
        const p = (i * 0.2 + t * 0.42) % 1.2
        if (p >= 1) continue
        const y = 1253 - p * 730
        c.save()
        c.globalAlpha = Math.min(1, p * 7, (1 - p) * 6)
        c.translate(540 + Math.sin(p * 5) * 67, y)
        c.rotate(Math.cos(p * 5) * 0.06)
        const z = 0.64 + 0.38 * Math.sin(p * Math.PI)
        c.scale(z, z)
        box(c, -371, -75, 742, 150, 46, i % 2 ? '#3a103ae8' : '#fff8f2')
        dot(c, -289, 0, 54, i % 2 ? '#ff785c' : '#e42a77')
        label(c, n.slice(0, 2).toUpperCase(), -289, 0, 42, 94)
        label(c, n, -201, -18, 49, 417, i % 2 ? white : ink, 800, 'DM Sans Variable', 'left')
        box(c, -201, 27, 232 + i * 16, 13, 6, i % 2 ? '#f6dbff99' : '#8e799c')
        for (let j = 0; j < 3; j++)
          dot(c, 238 + 30 * j, 9 - 10 * Math.sin(t * 8 + j), 9, i % 2 ? '#ffda71' : '#ed4084')
        c.restore()
      }
      c.save()
      c.translate(855, 603 + 26 * Math.sin(t * 4))
      c.rotate(0.13 * Math.sin(t * 7))
      dot(c, 0, 0, 116 + beat * 33, '#ff364d')
      label(c, '+' + v, 0, 3, 94, 190)
      c.restore()
      break
    }
    case 'midnight': {
      glow(c, 540, 891, 493, '#5f80ffb0')
      for (let i = 0; i < 26; i++) {
        const theta = t * 0.34 + (i * tau) / 26
        const r = 336 + Math.sin(i * 7) * 53
        star(
          c,
          540 + Math.cos(theta) * r,
          881 + Math.sin(theta) * r,
          14 + Math.sin(t * 2 + i) * 9 + beat * 8,
        )
      }
      const y = 876 + Math.cos(t * 2) * 28
      dot(c, 540, y, 247, '#ffefa8')
      dot(c, 625 + Math.cos(t) * 39, y - 78, 216, '#261961')
      for (let j = 0; j < 3; j++) {
        const p = (t * 0.56 + j * 0.33) % 1
        const x = 1090 - 1300 * p,
          cy = 448 + 485 * p + j * 123
        line(c, x, cy, x + 92, cy - 49, 4, '#ffeabb99')
        star(c, x, cy, 31)
      }
      label(c, 'z', 747, 864 + 28 * Math.sin(t * 2), 81, 150, white, 900)
      label(c, 'Z', 824, 764 + 28 * Math.sin(t * 2 - 1), 116, 150, accent)
      break
    }
    case 'twins': {
      const symbol = s.icons![index]
      const b = Math.abs(Math.sin(2.7 * t))
      for (const dir of [-1, 1]) {
        c.save()
        c.translate(540 + dir * (156 + 112 * b), 913 - 146 * b + dir * 51 * Math.sin(t * 3))
        c.rotate(dir * (b * 0.52 - 0.16))
        const r = 187 + beat * 28
        glow(c, 0, 0, 321, dir < 0 ? '#ff58bdaf' : '#60ecffbd')
        dot(c, 0, 0, r, '#ffffff22')
        label(c, symbol, 0, 0, 300 + beat * 45, 358)
        box(c, -125, 204, 250, 77, 38, dir < 0 ? white : accent)
        label(c, dir < 0 ? 'YOU' : n.slice(0, 14), 0, 243, 41, 210, ink)
        c.restore()
      }
      for (let i = 0; i < 8; i++)
        star(c, 540 + Math.cos(i * 5) * b * 238, 876 + Math.sin(i * 5) * b * 347, 41 * (1 - b))
      break
    }
    case 'rally': {
      box(c, 78, 592, 924, 590, 100, '#060c35ab')
      for (let i = 0; i < 10; i++) line(c, 540, 609 + 56 * i, 540, 638 + 56 * i, 7, '#ffffff57')
      const ball = (time: number) => {
        const p = (time * 1.58 + 20) % 2
        return [182 + 716 * (1 - Math.abs(1 - p)), 879 + Math.sin(time * 4.3) * 192]
      }
      for (let j = 13; j >= 0; j--) {
        const [x, y] = ball(t - j * 0.017)
        dot(c, x, y, 38 - j * 2, j ? '#ffef8e33' : '#fff49a')
      }
      const [x, y] = ball(t)
      glow(c, x, y, 130 + beat * 90, '#fffb85cc')
      for (let i = 0; i < 2; i++) {
        const px = i ? 918 : 127
        const cy = 879 + Math.sin(t * 4.3 + (i ? 1 - x / 898 : x / 898) * 1.6) * 178
        box(c, px, cy - 98, 35, 196, 17, i ? '#ff75ad' : '#93f9fb')
      }
      label(c, 'YOU', 284, 1255, 46, 375)
      label(c, n, 786, 1255, 46, 375, accent)
      break
    }
  }
  c.restore()
  c.save()
  if (m.hidden) {
    c.restore()
    return true
  }
  c.translate(540, 1445)
  c.rotate(-0.028 + 0.022 * Math.sin(t * 2))
  const k = 1 + 0.04 * beat + jump * 0.21
  c.scale(k, k)
  box(c, -443, -91, 886, 182, 42, white)
  label(c, n, 0, 0, 112, 808, ink, 950)
  c.restore()
  label(c, v + ' ' + s.detail, 540, 1647, 59, 948)
  for (let i = 0; i < s.rows.length; i++)
    dot(
      c,
      540 + (i - (s.rows.length - 1) / 2) * 38,
      1746,
      i === index ? 12 : 8,
      i === index ? white : '#ffffff66',
    )
  return true
}
