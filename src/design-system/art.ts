export type C = CanvasRenderingContext2D
export const tau = Math.PI * 2
export const white = '#fff'
export function box(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  color: string | CanvasGradient,
) {
  c.fillStyle = color
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fill()
}
export function dot(c: C, x: number, y: number, r: number, color: string) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fill()
}
export function line(c: C, x: number, y: number, b: number, d: number, w: number, color: string) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(b, d)
  c.lineWidth = w
  c.strokeStyle = color
  c.stroke()
}
export function star(c: C, x: number, y: number, r: number, color = white) {
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.moveTo(0, -r)
  for (let i = 0; i < 4; i++) {
    c.quadraticCurveTo(0, 0, r, 0)
    c.rotate(Math.PI / 2)
  }
  c.fillStyle = color
  c.fill()
  c.restore()
}
export function logo(c: C, x: number, y: number, r: number) {
  c.save()
  c.translate(x, y)
  c.scale(r / 100, r / 100)
  c.lineWidth = 9
  c.strokeStyle = white
  c.beginPath()
  c.roundRect(-45, -45, 90, 90, 26)
  c.stroke()
  c.beginPath()
  c.arc(0, 0, 22, 0, tau)
  c.stroke()
  dot(c, 26, -26, 6, white)
  c.restore()
}
export function label(
  c: C,
  s: string | number,
  x: number,
  y: number,
  size: number,
  max = 920,
  color = white,
  weight = 800,
  face = 'DM Sans Variable',
  align: CanvasTextAlign = 'center',
  track = -0.045,
) {
  c.save()
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillStyle = color
  c.letterSpacing = size * track + 'px'
  c.font = weight + ' ' + size + 'px "' + face + '", sans-serif'
  const width = c.measureText(String(s)).width
  if (width > max) {
    const z = max / width
    c.translate(x, y)
    c.scale(z, z)
    x = 0
    y = 0
  }
  c.fillText(String(s), x, y)
  c.restore()
}
export function glow(c: C, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}
export function noise(c: C) {
  const grain = document.createElement('canvas')
  grain.width = grain.height = 220
  const ctx = grain.getContext('2d')!,
    pixels = ctx.createImageData(220, 220)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const v = Math.random() * 255
    pixels.data.set([v, v, v, 19], i)
  }
  ctx.putImageData(pixels, 0, 0)
  c.fillStyle = c.createPattern(grain, 'repeat')!
  c.fillRect(0, 0, 1080, 1920)
}
function ribbon(c: C, from: number[], to: number[], palette: string[]) {
  const mix = (a: number, b: number, t: number) => a + (b - a) * t
  const p = (i: number, t: number) => mix(from[i], to[i], t)
  for (let i = 0; i <= 650; i++) {
    const t = i / 650,
      idx = t * (palette.length - 1.0001),
      n = Math.floor(idx),
      k = idx - n
    const [a, b] = [palette[n], palette[n + 1]].map((x) => parseInt(x, 16))
    const shine = 1 + 0.09 * Math.sin(i * 0.49) + 0.13 * Math.cos(i * 0.135)
    const rgb = [16, 8, 0].map((j) => Math.floor(mix((a >> j) & 255, (b >> j) & 255, k) * shine))
    c.beginPath()
    c.moveTo(p(0, t), p(1, t))
    for (let j = 2; j < from.length; j += 6)
      c.bezierCurveTo(p(j, t), p(j + 1, t), p(j + 2, t), p(j + 3, t), p(j + 4, t), p(j + 5, t))
    c.strokeStyle = 'rgb(' + rgb.join(',') + ')'
    c.lineWidth = 3
    c.stroke()
  }
}
export function coverArt(c: C) {
  const g = c.createLinearGradient(0, 0, 730, 1920)
  ;['#3210aa', '#5531fc', '#ad0ae2', '#fa126f', '#ff5b0b'].forEach((v, i) => g.addColorStop(i / 4, v))
  box(c, 0, 0, 1080, 1920, 0, g)
  glow(c, 100, 1220, 900, '#ff0972')
  glow(c, 1040, 570, 880, '#531ef9')
  ribbon(
    c,
    [-200, 840, 450, 690, 140, 20, 1380, 430],
    [-200, 170, 240, -380, 580, 650, 1380, -420],
    ['3f08cf', '8341ff', '3c27ff', '444fff', '72eaff', 'f3c9ff', 'f728ef', '9211eb', '451ae7'],
  )
  ribbon(
    c,
    [-200, 540, 300, 570, 240, -240, 1340, 130],
    [-200, 0, 220, 210, 400, 520, 1340, -460],
    ['6f21fe', 'ce62ff', 'ff48dd', 'fc105a', 'ff625d', 'ffa649', 'fff49a'],
  )
  ribbon(
    c,
    [-240, 1280, 310, 1830, 790, 1180, 1450, 1220],
    [-240, 2120, 130, 1490, 780, 2330, 1450, 540],
    ['f3078a', 'ff2797', 'ff69b7', 'ff1259', 'ff3c17', 'ffad10', 'fff4a1', 'ff791f', 'f42853'],
  )
  ribbon(
    c,
    [-120, 2070, 760, 1300, 700, 2160, 1220, 1250],
    [-120, 1720, 590, 2140, 680, 1460, 1220, 1960],
    ['ff8f00', 'ff4517', 'ff174c', 'ff3480', 'fa08ab', '9c12fa', '3929ff'],
  )
  glow(c, 40, 1790, 400, '#ffc42aaa')
  noise(c)
}
export function coverTitle(c: C, t = 1, name = '') {
  c.save()
  c.translate(540, 930)
  c.scale(0.86 + 0.14 * t, 0.86 + 0.14 * t)
  logo(c, 0, -265, 144)
  label(c, '2026', 0, 0, 389, 892, white, 1000, 'DM Sans Variable', 'center', -0.095)
  c.rotate(-0.135)
  label(c, 'Wrapped', -16, 246, 265, 854, white, 400, 'Grand Hotel', 'center', -0.025)
  c.restore()
  star(c, 200, 654, 51)
  star(c, 865, 535, 31)
  star(c, 903, 1085, 48)
  star(c, 154, 1170, 22)
  if (name) label(c, name, 540, 1468, 62, 800)
}
export function canvas(width = 1080) {
  const el = document.createElement('canvas')
  el.width = width
  el.height = (width * 16) / 9
  const c = el.getContext('2d')!
  c.scale(width / 1080, width / 1080)
  return c
}
export function preview(c: C, i: number) {
  if (i === 0) {
    coverArt(c)
    coverTitle(c)
  }
  if (i === 1) {
    box(c, 0, 0, 1080, 1920, 0, '#4713d2')
    glow(c, 100, 1000, 950, '#be54ff')
    for (let j = 0; j < 20; j++) {
      c.strokeStyle = '#e9aaff55'
      c.lineWidth = 4
      c.beginPath()
      c.arc(570, 990, 245 + j * 52, 0, tau)
      c.stroke()
    }
    noise(c)
    label(c, 'Your top emoji', 540, 393, 101)
    label(c, '😂', 525, 930, 735, 1020)
    label(c, '1,284 times', 540, 1480, 112)
  }
  if (i === 2) {
    box(c, 0, 0, 1080, 1920, 0, '#ff4113')
    glow(c, 940, 650, 1000, '#ffae26')
    glow(c, 440, 1770, 910, '#f91478')
    for (let j = 0; j < 12; j++) {
      c.save()
      c.translate(540, 875)
      c.rotate((j * Math.PI) / 6)
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(-91, -1160)
      c.lineTo(91, -1160)
      c.fillStyle = '#ffdd7033'
      c.fill()
      c.restore()
    }
    noise(c)
    label(c, 'All the love', 540, 390, 112)
    label(c, '❤️', 560, 900, 765, 1020)
    label(c, '8,492 likes', 540, 1450, 112)
  }
  for (let j = 0; j < 6; j++) box(c, 51 + j * 165, 54, 153, 9, 6, j < 2 ? white : '#ffffff70')
  logo(c, 98, 146, 75)
  label(c, 'Instagram', 163, 145, 48, 600, white, 800, 'DM Sans Variable', 'left')
  star(c, 133, 1370, 39)
  star(c, 913, 1430, 59)
  for (let j = 0; j < 3; j++) dot(c, 956 + j * 21, 142, 7, white)
  line(c, 501, 1787, 540, 1752, 10, white)
  line(c, 537, 1752, 580, 1787, 10, white)
}
