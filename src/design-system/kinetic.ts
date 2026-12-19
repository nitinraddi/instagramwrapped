import Matter from 'matter-js'
import { forceSimulation, forceCollide, forceX, forceY, type SimulationNodeDatum } from 'd3-force'
import type { Slide } from '../slides/model'
import { box, dot, glow, label, line, white } from './art'
import type { Frame } from './special'
export function rain(s: Slide) {
  const { Bodies, Engine, Composite } = Matter
  const world = Engine.create()
  const walls = [
    [540, 1400, 1400, 60],
    [0, 200, 45, 3000],
    [1080, 200, 45, 3000],
  ].map(([x, y, w, h]) => Bodies.rectangle(x, y, w, h, { isStatic: true }))
  const bodies = Array.from({ length: 30 }, (_, i) =>
    Bodies.circle(135 + (i % 5) * 200, -Math.floor(i / 5) * 200, 77 + (i % 4) * 5, {
      restitution: 0.51,
    }),
  )
  Composite.add(world.world, [...bodies, ...walls])
  let tick = 0,
    lastTap = 0
  return ({ c, big, detail, time, motion }: Frame) => {
    if (lastTap !== motion.tap) {
      lastTap = motion.tap
      bodies.forEach((body, i) =>
        Matter.Body.setVelocity(body, {
          x: (body.position.x - motion.x) * 0.016,
          y: -12 - (i % 6) * 2.3,
        }),
      )
    }
    while (tick < time * 60) {
      if (tick === 201 || tick === 331)
        bodies.forEach((body, i) => {
          if (i % 3 === 0) Matter.Body.setVelocity(body, { x: Math.sin(i) * 8, y: -16 })
        })
      Engine.update(world, 1000 / 60)
      tick++
    }
    c.save()
    c.beginPath()
    c.rect(0, 480, 1080, 900)
    c.clip()
    bodies.forEach(({ position, angle }, i) => {
      c.save()
      c.translate(position.x, position.y)
      c.rotate(angle)
      label(c, s.rows[i % s.rows.length][0], 0, 0, 157, 180)
      c.restore()
    })
    c.restore()
    big(1525, 190)
    detail(1698)
    return true
  }
}
type Node = SimulationNodeDatum & { x: number; y: number; r: number; name: string; v: number }
export function network(s: Slide) {
  const map = s.id === 'map'
  const nodes: Node[] = s.rows.map(([name, v], i) => ({
    x: 540 + Math.cos(i * 2.4) * 330,
    y: 954 + Math.sin(i * 2.4) * 413,
    name,
    v: Number(v),
    r: 32 + Math.sqrt(Number(v) / Number(s.rows[0][1])) * (map ? 45 : 70),
  }))
  const sim = forceSimulation(nodes)
    .force('x', forceX<Node>((_, i) => (map ? 295 + 250 * (s.series[i] || 0) : 540)).strength(0.06))
    .force('y', forceY<Node>(970).strength(0.046))
    .force(
      'avoid',
      forceCollide<Node>((n) => n.r + (map ? 5 : 26)),
    )
    .stop()
  sim.tick(170)
  nodes.forEach((n) => {
    n.x = Math.max(99, Math.min(981, n.x))
    n.y = Math.max(536, Math.min(1340, n.y))
  })
  const home = nodes.map((n) => [n.x, n.y])
  return ({ c, time, accent, selected, big, detail, a, motion, tilt }: Frame) => {
    nodes.forEach((n, i) => {
      const [x, y] = home[i]
      n.x = x + Math.cos(time * 2 + i) * 17 + tilt * 25
      n.y = y + Math.sin(time * 1.8 + i) * 22
      motion.targets[i] = { x: n.x, y: n.y, r: n.r }
    })
    nodes.forEach((n, i) => {
      line(c, 540, 968, n.x, n.y, 2 + n.r * 0.075, '#ffffff6b')
      if (i && i % 3 === 0) line(c, n.x, n.y, nodes[i - 1].x, nodes[i - 1].y, 3, '#ffffff42')
    })
    nodes.forEach(({ x, y, r, name }, i) => {
      glow(c, x, y, r * 2.2, accentHex(c, i === 0 ? white : accent) + '99')
      dot(
        c,
        x,
        y,
        r * a * (1 + 0.06 * Math.sin(time * 2 + i) + motion.beat * 0.11),
        (selected < 0 ? 0 : selected) === i
          ? white
          : ['#fa9ae8', '#9cdcff', '#ffdf97'][s.series[i] || 0],
      )
      label(c, name.slice(0, 2).toUpperCase(), x, y, r * 0.82, r * 1.7, '#160837')
    })
    if (map) {
      const n = nodes[Math.max(0, selected) % nodes.length]
      label(c, n.name, 540, 1535, 92)
      label(c, n.v + ' interactions · ' + s.detail, 540, 1660, 47)
    } else {
      big(1494, 144)
      detail(1610)
      label(
        c,
        '#' + (Math.max(0, selected) + 1) + '  ' + nodes[Math.max(0, selected) % nodes.length].name,
        540,
        1700,
        47,
        930,
        accent,
      )
    }
    return true
  }
}
function accentHex(c: Frame['c'], color: string) {
  c.fillStyle = color
  return String(c.fillStyle)
}
export function podium({ c, s, a, accent, detail, time, motion }: Frame) {
  const order = s.rows.length === 1 ? [0] : s.rows.length === 2 ? [1, 0] : [1, 0, 2]
  order.forEach((i, j) => {
    const x = 540 + (j - (order.length - 1) / 2) * 317,
      y = 1240 - (540 - i * 131) * a + Math.sin(time * 2.5 + i) * 22 - motion.beat * 22
    box(c, x - 149, y, 298, 1350 - y, 42, i ? '#170832bc' : accent)
    dot(c, x, y - 133, 110, i ? '#ffffff40' : white)
    label(c, s.rows[i][0].slice(0, 2).toUpperCase(), x, y - 130, 87, 175, i ? white : '#251445')
    label(c, '#' + (i + 1), x, y + 89, 82, 220, i ? white : '#150b33')
    label(c, s.rows[i][0], x, y + 192, 50, 273, i ? white : '#150b33')
    label(c, s.rows[i][1], x, y + 260, 48, 268, i ? white : '#150b33')
  })
  detail(1460)
  s.rows
    .slice(3, 5)
    .forEach(([n, v], i) => label(c, '#' + (i + 4) + '   ' + n + '   ·   ' + v, 540, 1570 + i * 88, 49))
  return true
}
