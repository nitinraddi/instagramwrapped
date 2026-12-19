import { fonts } from './design-system/fonts'
import { renderer } from './design-system/render'
import { canvas } from './design-system/art'
import { demo } from './demo'
import { compose, initial } from './slides/model'
import { factories } from './slides'
await fonts()
for (const s of compose(demo(), initial, factories).slice(Number(location.hash.slice(1)) || 0)) {
  const c = canvas(405)
  renderer(s, 405)(c, 2)
  c.canvas.style.width = '200px'
  document.body.append(c.canvas)
}
document.body.dataset.ready = 'yes'
