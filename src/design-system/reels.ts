import { box, dot, glow, label, line, star, tau, white } from './art'
import type { Frame } from './special'

const ink = '#160b30'
const lime = '#dfff69'
const coral = '#ff659f'

export function reelClock({ c, s, time, a, b, motion, tilt, selected }: Frame) {
  const index = Math.max(0, selected) % s.rows.length
  const [hour, views] = s.rows[index]
  const active = (parseInt(hour) % 12) + (hour.endsWith('PM') ? 12 : 0)
  const max = Math.max(...s.series)
  const count = s.series.reduce((n, v) => n + v, 0)
  const kick = Math.sin(Math.PI * Math.min(1, motion.age * 2))
  const turn = time * 0.87 + (motion.tap - kick) * 0.5
  c.save()
  c.translate(540 + tilt * 30, 842 + 12 * Math.sin(time * 2))
  c.scale(b, b)
  glow(c, 0, 0, 560, '#ff4e9399')
  dot(c, 0, 0, 339, ink)
  c.lineCap = 'round'
  for (let i = 0; i < 72; i++) {
    const angle = (i * tau) / 72
    const x = Math.cos(angle),
      y = Math.sin(angle)
    const length = 349 + (i % 6 ? 9 : 38) + 17 * motion.beat
    line(c, x * 341, y * 341, x * length, y * length, i % 6 ? 6 : 12, i % 6 ? '#ffffff88' : white)
  }
  c.beginPath()
  c.arc(0, 0, 317, turn, turn + 4.5)
  c.strokeStyle = coral
  c.lineWidth = 15
  c.stroke()
  star(c, 317 * Math.cos(turn + 4.5), 317 * Math.sin(turn + 4.5), 41 + motion.beat * 22, lime)
  c.save()
  c.translate(0, -142)
  c.rotate(0.1 * Math.sin(time * 2))
  box(c, -72, -45, 144, 90, 27, lime)
  c.beginPath()
  c.moveTo(-15, -26)
  c.lineTo(28, 0)
  c.lineTo(-15, 26)
  c.fillStyle = ink
  c.fill()
  c.restore()
  label(c, typeof s.value === 'number' ? s.value.toLocaleString('en-US') : s.value, 0, 6, 147, 560)
  label(c, s.detail, 0, 127, 42, 487, lime, 700)
  c.restore()
  box(c, 74, 1260, 932, 420, 62, '#0b082cc9')
  label(
    c,
    count.toLocaleString('en-US') + ' Reel views',
    125,
    1327,
    47,
    415,
    white,
    800,
    'DM Sans Variable',
    'left',
  )
  label(
    c,
    (index ? '#' + (index + 1) : 'Peak') +
      '  ·  ' +
      hour +
      '  ·  ' +
      Number(views).toLocaleString('en-US'),
    951,
    1327,
    45,
    397,
    lime,
    800,
    'DM Sans Variable',
    'right',
  )
  for (let h = 0; h < 24; h++) {
    const x = 126 + h * 35
    const height = 8 + (a * 179 * s.series[h]) / max
    const y = 1573 - height
    box(c, x, y, 25, height, 12, h === active ? lime : coral)
    if (h === active) dot(c, x + 12, y - 22 - 9 * Math.sin(time * 5) - 20 * kick, 10, lime)
    if (h % 6 === 0)
      label(
        c,
        ['12 AM', '6 AM', '12 PM', '6 PM'][h / 6],
        x,
        1622,
        35,
        150,
        '#e9daff',
        650,
        'DM Sans Variable',
        'left',
      )
  }
  return true
}

const icons: Record<string, string> = {
  Comedy: '😂',
  Food: '🍕',
  Travel: '✈️',
  Music: '🎧',
  Dance: '🪩',
  'Film & TV': '🍿',
  Sports: '🏆',
  Fitness: '💪',
  Style: '👟',
  Gaming: '🎮',
  Pets: '🐾',
  Tech: '💻',
  'Art & design': '🎨',
  'Cars & bikes': '🏎️',
  Relationships: '💘',
  Likes: '❤️',
  Saves: '🔖',
  'Shares sent': '💌',
}
export function taste({ c, s, selected, time, tilt, a, b, motion }: Frame) {
  const i = Math.max(0, selected) % s.rows.length
  const [title, n] = s.rows[i]
  const pop = Math.sin(Math.PI * Math.min(1, motion.age * 2.6))
  const palette = [lime, '#ff9d54', '#9fffe9', '#fdb5ff', '#ffda6d']
  const color = palette[i]
  // A moving strip of film behind the selected genre.
  c.save()
  c.translate(540 + tilt * 20, 709 + 12 * Math.sin(time * 1.8))
  c.rotate(-0.085 + 0.03 * Math.sin(time * 2))
  box(c, -800, -162, 1600, 324, 0, ink)
  for (let x = -800 + ((time * 105) % 62); x < 800; x += 62) {
    for (const y of [-144, 119]) box(c, x, y, 39, 25, 6, '#fff0eb')
  }
  for (let j = -4; j < 5; j++) {
    const x = j * 237 + ((time * 105) % 237)
    box(c, x, -97, 219, 194, 28, palette[(j + 5) % 5])
    star(c, x + 109, 0, 68 + 16 * Math.cos(time * 3 + j), ink)
  }
  c.restore()
  c.save()
  c.translate(540 + tilt * 34, 698 + Math.sin(time * 2) * 14)
  c.rotate(0.05 * Math.cos(time * 2) - 0.18 * pop)
  const z = b * (1 + 0.035 * motion.beat + 0.1 * pop)
  c.scale(z, z)
  dot(c, 0, 0, 228, ink)
  dot(c, 0, 0, 210, color)
  if (s.art === 'creators') label(c, title.slice(0, 2).toUpperCase(), 0, -18, 175, 315, ink)
  else label(c, icons[title] ?? '🎬', 0, -10, 213, 314, ink, 500, 'Segoe UI Emoji')
  box(c, -129, 104, 258, 109, 55, ink)
  label(c, Math.round((100 * Number(n)) / s.series[0]) + '%', 0, 159, 80, 222, white)
  c.restore()
  label(c, title, 540, 990, 101, 935)
  label(c, s.detail, 540, 1085, 48, 920, white, 650)
  const gap = Math.min(145, 550 / s.rows.length)
  s.rows.forEach(([name, v], j) => {
    const y = 1407 + (j - (s.rows.length - 1) / 2) * gap
    const active = j === i
    const x = active ? 83 + 6 * Math.sin(time * 4) : 108
    const w = 1080 - 2 * x
    box(c, x, y - 47, w, 94, 39, active ? color : '#12051dbf')
    if (!active) box(c, x, y - 47, (a * w * Number(v)) / Number(s.rows[0][1]), 94, 39, '#ffffff21')
    const text = active ? ink : white
    label(c, '0' + (j + 1), x + 68, y, 41, 73, active ? ink : palette[j])
    label(c, name, x + 139, y, 52, 508, text, 750, 'DM Sans Variable', 'left')
    label(
      c,
      Number(v).toLocaleString('en-US'),
      1080 - x - 54,
      y,
      54,
      180,
      text,
      900,
      'DM Sans Variable',
      'right',
    )
  })
  return true
}
