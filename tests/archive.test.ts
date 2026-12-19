import { expect, it } from 'vitest'
import { parse } from '../src/parser'
import { ZipWriter, BlobWriter, TextReader } from '@zip.js/zip.js'
import { crc32 } from 'node:zlib'
// Virtual sparse ZIP64. The only content a reader should access is the JSON
// and directory at the end. No multi-gigabyte buffer or disk reservation.
it('seeks over a 5 GiB stored media entry without reading it', async () => {
  const size = 5 * 1024 ** 3
  const join = (...args: Buffer[]) => Buffer.concat(args)
  const u = (n: number) => {
    const b = Buffer.alloc(4)
    b.writeUInt32LE(n)
    return b
  }
  const short = (n: number) => {
    const b = Buffer.alloc(2)
    b.writeUInt16LE(n)
    return b
  }
  const long = (n: number) => {
    const b = Buffer.alloc(8)
    b.writeBigUInt64LE(BigInt(n))
    return b
  }
  const media = Buffer.from('clip.mp4'),
    json = Buffer.from('liked_posts.json')
  const content = Buffer.from('[{"title":"Mira","timestamp":1780750000}]')
  const max = 0xffffffff
  const len = content.length
  function entry(name: Buffer, n: number, offset: number, central: boolean) {
    const extra =
      n === size
        ? join(short(1), short(16), long(size), long(size))
        : central
          ? join(short(1), short(8), long(offset))
          : Buffer.alloc(0)
    const version = short(45)
    return join(
      central ? join(u(0x02014b50), version) : u(0x04034b50),
      version,
      Buffer.alloc(8),
      u(n === size ? 0 : crc32(content)),
      u(n === size ? max : n),
      u(n === size ? max : n),
      short(name.length),
      short(extra.length),
      central ? join(Buffer.alloc(10), u(offset ? max : 0)) : Buffer.alloc(0),
      name,
      extra,
    )
  }
  const first = entry(media, size, 0, false),
    offset = first.length + size
  const data = join(entry(json, len, offset, false), content)
  const directory = join(entry(media, size, 0, true), entry(json, len, offset, true))
  const tail = join(
    data,
    directory,
    u(0x06064b50),
    long(44),
    short(45),
    short(45),
    long(0),
    long(2),
    long(2),
    long(directory.length),
    long(offset + data.length),
    u(0x07064b50),
    u(0),
    long(offset + data.length + directory.length),
    u(1),
    u(0x06054b50),
    u(0),
    short(2),
    short(2),
    u(directory.length),
    u(max),
    short(0),
  )
  let bytes = 0
  class Sparse extends File {
    get size() {
      return offset + tail.length
    }
    slice(start = 0, end = this.size) {
      if (end - start > 1024 ** 2) throw Error('Oversized read')
      bytes += end - start
      const b = Buffer.alloc(end - start)
      if (start < first.length) first.copy(b, 0, start, end)
      if (end > offset)
        tail.copy(b, Math.max(0, offset - start), Math.max(0, start - offset), end - offset)
      return new Blob([b])
    }
  }
  const stats = await parse({ files: [new Sparse([], 'sparse.zip')], zone: 'UTC' })
  expect(stats.total).toBe(1)
  expect(bytes).toBeLessThan(1024 ** 2)
})
it('reads a deflated ZIP and groups contacts from independent threads', async () => {
  const zip = new ZipWriter(new BlobWriter(), { useWebWorkers: false })
  for (const name of ['Bee', 'Sam']) {
    const thread = {
      participants: [{ name: 'Me' }, { name }],
      messages: [{ sender_name: 'Me', timestamp_ms: 1780750000000, content: '🌴' }],
    }
    await zip.add('messages/inbox/' + name + '/message_1.json', new TextReader(JSON.stringify(thread)))
  }
  const stats = await parse({ files: [new File([await zip.close()], 'test.zip')], zone: 'UTC' })
  expect(stats.types.dm).toBe(2)
  expect(stats.name).toBe('Me')
  expect(stats.emoji['🌴']).toBe(2)
})
