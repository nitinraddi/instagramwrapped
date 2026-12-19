import { prepareAudio } from './audio/context'
import { useEffect, useRef, useState, type DragEvent } from 'react'
import {
  Archive,
  FolderOpen,
  ChevronLeft,
  ChevronRight,
  Settings2,
  CircleHelp,
  Play,
  ShieldCheck,
  Flame,
  ChevronDown,
  Upload,
} from 'lucide-react'
import { fonts } from './design-system/fonts'
import { preview } from './design-system/art'
import type { Options } from './slides/model'
async function dropped(items: DataTransferItemList) {
  const files: File[] = [],
    paths: string[] = []
  async function visit(entry: FileSystemEntry) {
    if (entry.isFile) {
      files.push(
        await new Promise<File>((resolve, reject) =>
          (entry as FileSystemFileEntry).file(resolve, reject),
        ),
      )
      paths.push(entry.fullPath)
      return
    }
    const reader = (entry as FileSystemDirectoryEntry).createReader()
    while (true) {
      const chunk = await new Promise<FileSystemEntry[]>((resolve, reject) =>
        reader.readEntries(resolve, reject),
      )
      if (!chunk.length) break
      for (const e of chunk) if (e.isDirectory || /\.(json|zip)$/i.test(e.name)) await visit(e)
    }
  }
  const entries = Array.from(items, (i) => i.webkitGetAsEntry?.())
  for (const e of entries) if (e) await visit(e)
  return { files, paths }
}
function Deck({ play }: { play: () => void }) {
  const [current, set] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    void fonts().then(() =>
      ref.current?.querySelectorAll('canvas').forEach((el, i) => {
        const c = el.getContext('2d')!
        c.scale(0.625, 0.625)
        preview(c, i)
      }),
    )
  }, [])
  const change = (d: number) => set((i) => (i + d + 3) % 3)
  return (
    <div className="showcase">
      <div ref={ref} className="deck">
        {[0, 1, 2].map((i) => {
          const pos = (i - current + 3) % 3
          return (
            <button
              key={i}
              aria-label={pos ? 'Preview ' + ['cover', 'emoji', 'likes'][i] : 'Play demo'}
              className={'print pos' + pos}
              onClick={() => (pos ? set(i) : play())}
            >
              <canvas width="675" height="1200" />
            </button>
          )
        })}
        <i className="glint a" />
        <i className="glint b" />
        <i className="glint c" />
        <i className="glint d" />
      </div>
      <div className="carousel flex items-center justify-center">
        <button aria-label="Previous preview" onClick={() => change(1)}>
          <ChevronLeft />
        </button>
        {[1, 0, 2].map((i) => (
          <button
            key={i}
            className={'pg ' + (current === i ? 'lit' : '')}
            onClick={() => set(i)}
            aria-label={'Show ' + ['cover', 'emoji', 'likes'][i] + ' preview'}
            aria-pressed={i === current}
          />
        ))}
        <button aria-label="Next preview" onClick={() => change(-1)}>
          <ChevronRight />
        </button>
      </div>
    </div>
  )
}
type Props = {
  open: (v: 'help' | 'settings') => void
  play: () => void
  load: (files: File[], paths?: string[]) => void
  options: Options
  update: (v: Partial<Options>) => void
  error: string
}
export function Landing({ open, play, load, options, update, error }: Props) {
  const [drag, setDrag] = useState(false)
  const zip = useRef<HTMLInputElement>(null),
    folder = useRef<HTMLInputElement>(null)
  async function drop(e: DragEvent) {
    e.preventDefault()
    prepareAudio()
    setDrag(false)
    const fallback = Array.from(e.dataTransfer.files)
    try {
      const { files, paths } = await dropped(e.dataTransfer.items)
      if (files.length) {
        load(files, paths)
        return
      }
    } catch {
      /* fall back to files */
    }
    load(fallback)
  }
  return (
    <main
      className="landing"
      onDragOver={(e) => {
        e.preventDefault()
        setDrag(true)
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDrag(false)
      }}
      onDrop={drop}
    >
      <header className="top flex items-center justify-between">
        <div className="brand flex items-center">
          <img src="/mark.svg" width="34" height="34" alt="" />
          <span>Instagram</span>
          <i />
          Wrapped
        </div>
        <div className="flex items-center gap-6">
          <button aria-label="How it works" className="help" onClick={() => open('help')}>
            <CircleHelp size={18} />
            How it works
          </button>
          <button className="round" onClick={() => open('settings')} aria-label="Settings">
            <Settings2 size={20} />
          </button>
        </div>
      </header>
      <section className="hero">
        <div className="intro">
          <div className="edition">
            <i /> 2026 EDITION
          </div>
          <h1>
            Your year,
            <br />
            <span>wrapped.</span>
          </h1>
          <p className="introtext">
            Turn your Instagram data into a story of your year, your people, and everything in between.
          </p>
          <div className={'drop ' + (drag ? 'drag' : '')}>
            <input
              ref={zip}
              hidden
              type="file"
              multiple
              accept=".zip"
              onChange={(e) => load(Array.from(e.target.files || []))}
            />
            <input
              ref={folder}
              hidden
              type="file"
              multiple
              {...{ webkitdirectory: '' }}
              onChange={(e) => load(Array.from(e.target.files || []))}
            />
            <div className="dropTitle">
              <div className="up">
                <Upload size={24} />
              </div>
              <div>
                <strong>{drag ? 'Drop to get started' : 'Drop your Instagram export'}</strong>
                <small>ZIP or folder · JSON format</small>
              </div>
            </div>
            <div className="fileBtns flex gap-3">
              <button
                onClick={() => {
                  prepareAudio()
                  zip.current?.click()
                }}
              >
                <Archive size={18} />
                Choose ZIP
              </button>
              <button
                onClick={() => {
                  prepareAudio()
                  folder.current?.click()
                }}
              >
                <FolderOpen size={19} />
                Choose folder
              </button>
            </div>
          </div>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="utility flex items-center justify-between">
            <button aria-pressed={options.spicy} onClick={() => update({ spicy: !options.spicy })}>
              <Flame size={17} color="#ff875d" fill="#f54f38" /> Spicy slides{' '}
              <i className={'switch ' + (options.spicy ? 'on' : '')} />
            </button>
            <button onClick={() => open('settings')}>
              {['Wholesome', 'Witty', 'Roasty', 'Savage'][options.tone]} tone <ChevronDown size={16} />
            </button>
          </div>
          <button className="demo" onClick={play}>
            <Play size={18} fill="currentColor" />
            Try demo
          </button>
          <div className="safe">
            <ShieldCheck size={17} />
            Your data never leaves this device
          </div>
        </div>
        <Deck play={play} />
      </section>
    </main>
  )
}
