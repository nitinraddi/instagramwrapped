import { prepareAudio } from './audio/context'
import { Landing } from './Landing'
import { lazy, Suspense, useRef, useState } from 'react'
import { initial, type Options } from './slides/model'
import { Dialog, Settings, Help } from './Controls'
import { zoneDefault } from './parser/schema'
import type { Stats } from './metrics'
import { automatic, type MusicLanguage } from './metrics/language'
const Player = lazy(() => import('./Player'))
export function App() {
  const [panel, open] = useState<'settings' | 'help' | null>(null),
    [options, set] = useState(initial)
  const [owner, setOwner] = useState(''),
    [zone, setZone] = useState(zoneDefault)
  const update = (v: Partial<Options>) => set((o) => ({ ...o, ...v }))
  const [stats, show] = useState<Stats>(),
    [error, fail] = useState(''),
    [busy, stage] = useState(''),
    [progress, progressTo] = useState(0)
  const ref = useRef<Worker | null>(null)
  const [sample, setSample] = useState(false)
  const [musicLanguage, setMusicLanguage] = useState<MusicLanguage>('Auto')
  function stop() {
    ref.current?.terminate()
    ref.current = null
    stage('')
    progressTo(0)
  }
  function load(files: File[], paths?: string[]) {
    if (!files.length) return
    stop()
    setSample(false)
    fail('')
    stage('Opening your archive')
    const w = new Worker(new URL('./parser/worker.ts', import.meta.url), { type: 'module' })
    ref.current = w
    w.onmessage = ({ data }) => {
      if (data.error) {
        stop()
        fail(data.error)
      } else if (data.stats) {
        stop()
        const d: Stats = data.stats
        if (!Object.keys(d.types).length && !Object.keys(d.close).length) {
          fail(
            d.unknownDM
              ? 'Could not identify your DM name. Set it in Settings, then import again.'
              : 'No supported activity for 2026. Check your date range and JSON format.',
          )
          return
        }
        show(d)
      } else {
        stage(data.stage)
        progressTo(data.progress)
      }
    }
    w.onerror = () => {
      stop()
      fail('Import stopped. Try the extracted folder or a new JSON archive.')
    }
    w.postMessage({ files, zone, paths, owner })
  }
  const loader = (
    <div className="loader">
      <img src="/mark.svg" width="64" alt="" />
      <h2>Building your year</h2>
      <p role="status">{busy || 'Setting the scene'}</p>
      <progress max={1} value={progress} />
      <button onClick={stop}>Cancel</button>
    </div>
  )
  return (
    <>
      {busy ? (
        loader
      ) : stats ? (
        <Suspense fallback={loader}>
          <Player
            data={stats}
            sample={sample}
            musicLanguage={musicLanguage}
            options={options}
            settings={() => open('settings')}
            modal={!!panel}
            exit={() => show(undefined)}
          />
        </Suspense>
      ) : (
        <Landing
          open={open}
          load={load}
          error={error}
          options={options}
          update={update}
          play={async () => {
            prepareAudio()
            const { demo } = await import('./demo')
            setSample(true)
            show(demo())
          }}
        />
      )}
      {panel && (
        <Dialog title={panel === 'help' ? 'How it works' : 'Settings'} close={() => open(null)}>
          {panel === 'help' ? (
            <Help />
          ) : (
            <Settings
              {...{ options, update, owner, setOwner, zone, setZone, musicLanguage, setMusicLanguage }}
              detectedLanguage={stats && automatic(stats.languages)}
            />
          )}
        </Dialog>
      )}
    </>
  )
}
