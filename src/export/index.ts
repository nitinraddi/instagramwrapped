import { renderer } from '../design-system/render'
import { canvas } from '../design-system/art'
import type { Slide } from '../slides/model'
export function save(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
}
const png = (el: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    el.toBlob((b) => (b ? resolve(b) : reject(Error('PNG rendering failed')))),
  )
export async function images(
  slides: Slide[],
  signal: AbortSignal,
  progress: (n: number) => void,
  individual = false,
  selected = -1,
) {
  const c = canvas()
  if (individual) {
    renderer(slides[0], 1080)(c, 4, 0, selected)
    const file = await png(c.canvas)
    signal.throwIfAborted()
    save(file, slides[0].id + '.png')
    return
  }
  const { BlobReader, BlobWriter, ZipWriter, configure } = await import('@zip.js/zip.js')
  configure({ useWebWorkers: false })
  const zip = new ZipWriter(new BlobWriter('application/zip'))
  for (const [i, s] of slides.entries()) {
    signal.throwIfAborted()
    renderer(s, 1080)(c, 4)
    await zip.add(
      String(i + 1).padStart(2, '0') + '-' + s.id + '.png',
      new BlobReader(await png(c.canvas)),
      { level: 0 },
    )
    progress((i + 1) / slides.length)
  }
  const blob = await zip.close()
  signal.throwIfAborted()
  save(blob, 'Wrapped-2026.zip')
}
export function videoType() {
  return typeof MediaRecorder === 'undefined'
    ? ''
    : ['video/mp4;codecs=avc1.42E028', 'video/webm;codecs=vp9', 'video/webm', 'video/mp4'].find((m) =>
        MediaRecorder.isTypeSupported(m),
      ) || ''
}
export async function video(
  slides: Slide[],
  signal: AbortSignal,
  progress: (n: number) => void,
  still = false,
) {
  const c = canvas(),
    mimeType = videoType()
  if (!mimeType || !c.canvas.captureStream)
    throw Error('Video recording is unavailable in this browser.')
  const parts: Blob[] = [],
    stream = c.canvas.captureStream(30)
  try {
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6500000 })
    recorder.ondataavailable = (e) => {
      if (e.data.size) parts.push(e.data)
    }
    let failed = false
    const done = new Promise<void>((resolve) => {
      recorder.onstop = () => resolve()
      recorder.onerror = () => {
        failed = true
        resolve()
      }
    })
    recorder.start(1000)
    try {
      for (const [i, s] of slides.entries()) {
        const draw = renderer(s, 1080),
          start = performance.now()
        let elapsed = 0
        do {
          signal.throwIfAborted()
          if (failed) throw Error('The browser stopped recording.')
          draw(c, still ? 4 : elapsed / 1000)
          progress((i + elapsed / 4500) / slides.length)
          await new Promise((r) => setTimeout(r, 32))
          elapsed = performance.now() - start
        } while (elapsed < 4500)
      }
    } finally {
      if (recorder.state !== 'inactive') recorder.stop()
      await done
    }
    signal.throwIfAborted()
    if (failed || !parts.length) throw Error('Recording failed. Try exporting PNGs.')
    save(
      new Blob(parts, { type: mimeType }),
      'Wrapped-2026.' + (mimeType.includes('mp4') ? 'mp4' : 'webm'),
    )
  } finally {
    stream.getTracks().forEach((t) => t.stop())
  }
}
