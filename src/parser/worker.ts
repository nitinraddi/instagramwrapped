import { parse, type RequestData } from './index'
self.onmessage = async ({ data }: MessageEvent<RequestData>) => {
  try {
    const stats = await parse(data, (stage, progress) => self.postMessage({ stage, progress }))
    self.postMessage({ stats })
  } catch (e) {
    self.postMessage({ error: e instanceof Error ? e.message : 'Could not read this export.' })
  }
}
