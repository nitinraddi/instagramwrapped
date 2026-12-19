// Tokenize only the envelope. Parse one array member (or scalar property) at a time.
export async function* records(stream: ReadableStream<Uint8Array>): AsyncGenerator<[string, unknown]> {
  const decoder = new TextDecoder(),
    reader = stream.getReader()
  let wrapper = false,
    started = false,
    array = false,
    key = '',
    isKey = false,
    depth = 0,
    quoted = false,
    escape = false,
    s = ''
  try {
    while (true) {
      const { value, done } = await reader.read()
      const chunk = decoder.decode(value, { stream: !done })
      for (let i = 0; i < chunk.length; i++) {
        const c = chunk[i]
        if (quoted) {
          s += c
          if (escape) escape = false
          else if (c === '\\') escape = true
          else if (c === '"') quoted = false
          continue
        }
        if (c === '"') {
          quoted = true
          s += c
          continue
        }
        if (depth) {
          s += c
          if (c === '[' || c === '{') depth++
          if (c === ']' || c === '}') depth--
          continue
        }
        if (!started) {
          if (/\s/.test(c)) continue
          if (c !== '{' && c !== '[') throw Error('Expected JSON')
          started = true
          wrapper = c === '{'
          isKey = wrapper
          array = !wrapper
          continue
        }
        if (c === ':' && isKey) {
          key = JSON.parse(s)
          s = ''
          isKey = false
          continue
        }
        if (c === '[' && !array) {
          array = true
          continue
        }
        if (c === '{' || c === '[') {
          depth++
          s += c
          continue
        }
        if (c === ',' || c === ']' || c === '}') {
          if (s.trim()) yield [key, JSON.parse(s)]
          s = ''
          if (c === ']') array = false
          if (wrapper && !array) isKey = true
          continue
        }
        if (!/\s/.test(c)) s += c
      }
      if (done) break
    }
    if (!started || quoted || depth || array || s) throw Error('Incomplete JSON')
  } finally {
    await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}
