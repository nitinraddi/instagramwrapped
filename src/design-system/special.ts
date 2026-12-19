import type { Motion } from './motion'
import { friends, friendsCards } from './friends'
import { reelClock, taste } from './reels'
import type { Slide } from '../slides/model'
import type { C } from './art'
export type Frame = {
  c: C
  s: Slide
  time: number
  a: number
  b: number
  big: (y?: number, size?: number) => void
  detail: (y?: number) => void
  rows: (y?: number, n?: number) => void
  accent: string
  tilt: number
  selected: number
  motion: Motion
}
import { rain, network, podium } from './kinetic'
import { label, white, box, dot, line, tau, star, glow } from './art'
export function special(s: Slide) {
  if (s.id === 'reels') return reelClock
  if (s.id === 'taste') return taste
  if (friendsCards.includes(s.id)) return friends
  if (s.id === 'rain') return rain(s)
  if (['map', 'constellation'].includes(s.id)) return network(s)
  if (['podium', 'finale'].includes(s.id)) return podium
  return (f: Frame) => {
    const { c, a, big, detail, rows, time, accent } = f
    switch (s.art) {
      case 'publishing':
        for (let i = 0; i < 3; i++) {
          c.save()
          c.translate(540, 785)
          c.rotate((i - 1) * 0.29 * a)
          c.fillStyle = ['#fb3285', '#7151fc', '#ff975d'][i]
          c.fillRect(-283, -252, 566, 503)
          c.restore()
        }
        big(800)
        detail(1190)
        rows(1330, 3)
        return true
      case 'words':
        s.rows.forEach(([v], i) => {
          c.save()
          c.translate(540, 1000)
          c.rotate((i % 2 ? 1 : -1) * (0.075 + 0.052 * Math.sin(time * 2.5 + i)))
          label(
            c,
            v,
            0,
            (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 125 * a,
            i ? 128 - i * 6 : 185,
            930,
            i % 3 ? white : accent,
            900,
          )
          c.restore()
        })
        detail(1670)
        return true
      case 'growth': {
        big(618, 217)
        detail(772)
        const max = Math.max(...s.series)
        for (const j of [0, 1]) {
          c.beginPath()
          c.moveTo(78, 1250)
          s.series
            .slice(j * 12, j * 12 + 12)
            .forEach((v, i) => c.lineTo(78 + i * 84, 1240 - (v / max) * 361 * a))
          c.lineTo(1002, 1250)
          c.closePath()
          c.fillStyle = j ? '#ff83c499' : '#83edffb3'
          c.fill()
          c.lineWidth = 7
          c.strokeStyle = j ? '#ff83c4' : '#83edff'
          c.stroke()
        }
        label(c, 'JAN    ·    🟦 Followers     🟪 Following    ·    DEC', 540, 1314, 34)
        rows(1435, 3)
        return true
      }
      case 'card':
        c.save()
        c.translate(540, 846)
        c.rotate(0.055 * Math.sin(time) + f.tilt * 0.12)
        c.translate(-540, -846)
        {
          const g = c.createLinearGradient(100 + 250 * Math.sin(time * 2), 500, 890, 1000)
          ;['#ffdd89', '#ff85e3', '#ac93ff', '#83ffdb', '#ffe182'].forEach((x, i) =>
            g.addColorStop(i / 4, x),
          )
          box(c, 119, 507, 842, 683, 50, g)
          box(c, 137, 525, 806, 647, 44, '#200c48d9')
        }
        star(c, 250, 651, 55)
        star(c, 838, 1050, 57)
        label(c, s.value, 540, 806, 171 * a, 738)
        detail(1008)
        c.restore()
        rows(1310, 3)
        return true
      case 'ticket':
        box(c, 152, 528, 776, 610, 40, '#ffefcf')
        dot(c, 150, 845, 51, '#320e54')
        dot(c, 930, 845, 51, '#320e54')
        label(c, s.value, 540, 728, 210 * a, 700, '#240f35')
        for (let i = 0; i < 62; i++)
          line(c, 239 + i * 10, 881, 239 + i * 10, 1048, 2 + ((i * 17) % 8), '#270937')
        detail(1230)
        rows(1350, 3)
        return true
      case 'lens':
        line(c, 752, 835, 921, 996, 41, accent)
        dot(c, 511, 704, 236, accent)
        dot(c, 511, 704, 211, '#120824')
        label(c, s.value, 511, 704, 153 * a, 353)
        detail(1035)
        rows(1155, 4)
        return true
      case 'signal':
        for (let i = 0; i < 8; i++) {
          c.beginPath()
          c.arc(540, 741, 140 + 33 * i, 0, tau)
          c.strokeStyle = '#ffffff40'
          c.lineWidth = 6
          c.stroke()
        }
        big(733, 131)
        detail(1030)
        rows(1153, 4)
        return true
      case 'film':
        for (let i = 0; i < 2; i++) {
          box(c, 81 + i * 864, 493, 58, 566, 6, '#151021')
          for (let j = 0; j < 10; j++) box(c, 93 + i * 864, 508 + j * 55, 34, 35, 5, '#fff3d9')
        }
        box(c, 139, 493, 807, 566, 0, '#160f28')
        big(728)
        detail(946)
        rows(1224, 4)
        return true
      case 'timer':
        for (let i = 0; i < 60; i++) {
          const r = (i * tau) / 60 + time * 0.16
          line(
            c,
            540 + Math.cos(r) * 304,
            809 + Math.sin(r) * 304,
            540 + Math.cos(r) * 340,
            809 + Math.sin(r) * 340,
            i % 5 ? 4 : 11,
            i % 5 ? white : accent,
          )
        }
        big(817, 159)
        detail(1248)
        rows(1411, 2)
        return true
      case 'people':
        for (let i = 0; i < 11; i++) {
          const x = 540 + Math.sin((i * tau) / 11 + time * 0.47) * 428,
            y = 1000 + Math.cos((i * tau) / 11 + time * 0.47) * 512
          dot(c, x, y, 84, i % 2 ? accent : '#ff97ca')
          label(c, ['💌', '🤭', '❤️', '👋', '💫'][i % 5], x, y, 93)
        }
        big(949, 158)
        detail(1107)
        return true
      case 'casefile': {
        const points = [
          [255, 684],
          [771, 673],
          [505, 1030],
          [246, 1335],
          [814, 1386],
        ]
        s.rows.forEach((_, i) => {
          const [x, y] = points[i],
            [u, v] = points[(i + 1) % s.rows.length]
          line(c, x, y, u, v, 11, '#ff285e')
        })
        s.rows.forEach(([n, v], i) => {
          const [x, y] = points[i]
          c.save()
          c.translate(x, y)
          c.rotate((i % 2 ? 0.12 : -0.09) * a + 0.078 * Math.sin(i + time * 2.8))
          box(c, -187, -144, 374, 297, 9, '#ffefbc')
          dot(c, 0, -57, 67, '#2f1a40')
          label(c, n.slice(0, 2).toUpperCase(), 0, -58, 55)
          label(c, n, 0, 55, 47, 342, '#211221')
          label(c, v + ' pts', 0, 111, 39, 324, '#ad1429', 400, 'Permanent Marker')
          dot(c, 0, -142, 18, '#ee2045')
          c.restore()
        })
        detail(1659)
        return true
      }
      case 'suspects':
        big(615, 139)
        s.rows.forEach(([n, v], i) => {
          const y = 844 + i * 155 + Math.sin(time * 2 + i) * 7
          label(c, n, 108, y, 54, 719, white, 700, 'DM Sans Variable', 'left')
          label(c, v, 908, y, 50, 164)
          box(c, 100, y + 52, 876, 26, 13, '#150823')
          box(
            c,
            100,
            y + 52,
            ((876 * Number(v)) / Math.max(1, Number(s.rows[0][1]))) * a,
            26,
            13,
            '#ffbb66',
          )
        })
        detail(1666)
        return true
      case 'silent':
        big(641, 302)
        detail(886)
        rows(1026)
        return true
      case 'trophy':
        glow(c, 540, 780, 438, '#ffa807aa')
        label(c, '🏆', 540, 771 + Math.sin(time * 2) * 31, 477 * a * (1 + f.motion.beat * 0.1))
        for (let i = 0; i < 13; i++)
          star(c, 540 + 401 * Math.cos(i), 771 + Math.sin(i) * 309, 22 + 13 * Math.cos(i + time))
        big(1141, 142)
        detail(1265)
        rows(1403, 3)
        return true
      case 'balance': {
        c.save()
        c.translate(540, 1001)
        c.rotate((f.s.series[0] > 0 ? -0.19 : 0.19) + 0.06 * Math.sin(time * 2))
        line(c, -408, 0, 408, 0, 29, white)
        dot(c, -315, -108, 98, accent)
        dot(c, 315, -108, 98, '#ffb679')
        label(c, 'You', -315, -108, 54, 176, '#241137')
        label(c, 'Them', 315, -108, 49, 176, '#241137')
        c.restore()
        dot(c, 540, 1100, 94, '#ff6988')
        big(608, 129)
        detail(1326)
        rows(1471, 2)
        return true
      }
      case 'radar':
        c.beginPath()
        c.moveTo(540, 967)
        c.arc(540, 967, 383, time * 2, time * 2 + 0.78)
        c.fillStyle = '#96fff437'
        c.fill()
        line(c, 540, 967, 540 + 383 * Math.cos(time * 2), 967 + 383 * Math.sin(time * 2), 5, '#b8fffc')
        for (let j = 1; j <= 5; j++) {
          c.beginPath()
          s.series.forEach((v, i) => {
            const angle = (i * tau) / 5 - Math.PI / 2,
              r = j === 5 ? v * 373 * a : j * 95
            c.lineTo(540 + r * Math.cos(angle), 967 + r * Math.sin(angle))
            if (j === 4)
              label(
                c,
                ['Volume', 'Night', 'You', 'Stories', 'Them'][i],
                540 + 431 * Math.cos(angle),
                967 + 448 * Math.sin(angle),
                43,
                178,
              )
          })
          c.closePath()
          c.strokeStyle = j === 5 ? accent : '#ffffff77'
          c.lineWidth = 5
          c.stroke()
          if (j === 5) {
            c.fillStyle = '#ffffff48'
            c.fill()
          }
        }
        big(1490, 131)
        detail(1643)
        return true
      case 'stars':
        for (let i = 0; i < 12; i++)
          star(c, 540 + 443 * Math.cos(i), 650 + 155 * Math.sin(i), 26 + 12 * Math.sin(time + i))
        big(653, 109)
        detail(901)
        rows(1042)
        return true
      case 'dealers':
        for (let i = 0; i < 6; i++) {
          c.save()
          c.translate(((i * 300 + time * 242) % 1800) - 366, 888)
          c.rotate(-0.16)
          box(c, -141, -312, 282, 624, 43, i % 2 ? '#ff5185' : '#8c75ff')
          label(c, ['😂', '😎', '🎥', '💀', '🫠', '🤣'][i], 0, 0, 181)
          c.restore()
        }
        detail(1359)
        rows(1496, 2)
        return true
      case 'autopsy':
        for (let i = 0; i < 7; i++) {
          const p = (time * 0.34 + i / 7) % 1
          c.save()
          c.globalAlpha = Math.sin(p * Math.PI)
          label(
            c,
            '👻',
            540 + (i % 2 ? 1 : -1) * (351 + Math.cos(time * 2 + i) * 54),
            1100 - p * 661,
            108,
          )
          c.restore()
        }
        box(c, 286, 492, 508, 497, 224, '#cbc2cf')
        box(c, 286, 728, 508, 265, 0, '#cbc2cf')
        box(c, 229, 946, 622, 67, 8, '#9c93b2')
        label(c, 'RIP', 540, 790, 181, 490, '#282134')
        detail(1106)
        rows(1242, 4)
        return true
      case 'close':
        dot(c, 540, 663, 221, '#39ee91')
        dot(c, 540, 663, 199, '#092535')
        for (let i = 0; i < 5; i++) {
          const t = time + (i * tau) / 5
          dot(c, 540 + 277 * Math.cos(t), 663 + 222 * Math.sin(t), 27 + f.motion.beat * 18, '#aaffd8')
        }
        big(679, 231)
        detail(971)
        rows(1090)
        return true
      case 'groups':
        for (let i = 0; i < 7; i++) {
          dot(c, 149 + 129 * i, 556 + Math.sin(time + i) * 41, 62, i % 2 ? accent : '#ff91c4')
          label(
            c,
            ['😅', '🤪', '🔥', '🥹', '💅', '😇', '💛'][i],
            149 + 129 * i,
            556 + Math.sin(time + i) * 41,
            83,
          )
        }
        big(761, 183)
        detail(920)
        rows(1035)
        return true
      case 'comments':
        box(c, 192, 467, 696, 362, 142, '#fff5ee')
        dot(c, 799, 820, 64, '#fff5ee')
        dot(c, 890, 883, 29, '#fff5ee')
        label(c, s.value, 540, 663, 233 * a, 590, '#2a154c')
        detail(946)
        rows(1070)
        return true
      case 'twist':
        big(690)
        detail(888)
        s.series.forEach((v, i) => {
          const h = ((523 * v) / Math.max(...s.series)) * a * (0.95 + 0.05 * Math.sin(time * 3))
          box(
            c,
            89 + i * 76,
            1550 - h,
            62,
            10 + h,
            28,
            v === Math.max(...s.series) ? accent : '#ffffff88',
          )
          label(c, 'JFMAMJJASOND'[i], 118 + i * 76, 1618, 37)
        })
        return true
      case 'credits':
        for (let i = 0; i < 21; i++)
          star(
            c,
            540 + Math.cos(i * 2.4 + time * 0.29) * 453,
            924 + Math.sin(i * 2.4 + time * 0.29) * 420,
            32 + 14 * Math.sin(time + i),
            i % 3 ? white : accent,
          )
        big(892, 286)
        label(c, 'Wrapped', 540, 1080, 195, 744, white, 400, 'Grand Hotel')
        ;[
          'These are fun estimates from activity',
          'patterns, not facts about anyone’s',
          'feelings or intentions.',
        ].forEach((t, i) => label(c, t, 540, 1507 + i * 66, 49, 930, white, 600))
        return true
      default:
        return false
    }
  }
}

import '@fontsource/permanent-marker/latin.css'
if (typeof document !== 'undefined') void document.fonts.load('400 40px "Permanent Marker"')
