// Unlock Web Audio during the ordinary demo or file-picker gesture, before async parsing.
let ready: AudioContext | undefined
export function prepareAudio() {
  if (!window.AudioContext) return
  try {
    if (!ready || ready.state === 'closed') ready = new AudioContext()
    if (ready.state !== 'running') void ready.resume().catch(() => {})
    return ready
  } catch {
    return
  }
}
export function releaseAudio(ctx: AudioContext) {
  if (ready === ctx) ready = undefined
  void ctx.close().catch(() => {})
}
