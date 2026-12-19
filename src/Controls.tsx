import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { tones, initial, type Options } from './slides/model'
import { defaults } from './metrics/people'
import type { Language, MusicLanguage } from './metrics/language'
export function Dialog({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modal">
        <header className="flex items-center justify-between">
          <h2>{title}</h2>
          <button className="round" aria-label="Close dialog" onClick={close}>
            <X size={19} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
export function Settings({
  options: o,
  update,
  owner,
  zone,
  setOwner,
  setZone,
  musicLanguage,
  setMusicLanguage,
  detectedLanguage,
}: {
  options: Options
  update: (p: Partial<Options>) => void
  owner: string
  zone: string
  setOwner: (v: string) => void
  setZone: (v: string) => void
  musicLanguage: MusicLanguage
  setMusicLanguage: (v: MusicLanguage) => void
  detectedLanguage?: Language
}) {
  return (
    <>
      <label>
        Story tone
        <select value={o.tone} onChange={(e) => update({ tone: +e.target.value })}>
          {tones.map((t, i) => (
            <option value={i} key={t}>
              {t}
            </option>
          ))}
        </select>
      </label>
      <label>
        Music language
        <select
          aria-label="Music language"
          value={musicLanguage}
          onChange={(e) => setMusicLanguage(e.target.value as MusicLanguage)}
        >
          <option value="Auto">{detectedLanguage ? `Auto · ${detectedLanguage}` : 'Auto'}</option>
          <option value="Hindi">Hindi</option>
          <option value="English">English</option>
        </select>
      </label>
      <p>
        Auto picks the vocal language from your sent messages and comments. Instrumentals follow each
        slide’s mood.
      </p>
      <label>
        Hide names
        <input type="checkbox" checked={o.hide} onChange={() => update({ hide: !o.hide })} />
      </label>
      <label>
        Show spicy slides
        <input type="checkbox" checked={o.spicy} onChange={() => update({ spicy: !o.spicy })} />
      </label>
      <p>
        Spicy slides include profile interest, suspects, chat radar, ghost reports and unfollows.
        They’re playful estimates.
      </p>
      <details>
        <summary>Import settings</summary>
        <p>
          Applies to the next import. Enter your exact DM display name if Instagram omitted your profile
          and your messages were skipped.
        </p>
        <label>
          Your DM name
          <input value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="Auto-detect" />
        </label>
        <label>
          Time zone
          <select value={zone} onChange={(e) => setZone(e.target.value)}>
            {[...new Set([zone, 'Asia/Kolkata', 'UTC', ...Intl.supportedValuesOf('timeZone')])].map(
              (z) => (
                <option key={z}>{z}</option>
              ),
            )}
          </select>
        </label>
      </details>
      <details>
        <summary>Debug · interaction weights</summary>
        <p>
          Each signal is multiplied by its weight before adding it to the interaction score. A shared
          message counts as both a DM and a share.
        </p>
        {(Object.keys(defaults) as (keyof typeof defaults)[]).map((k) => (
          <label key={k}>
            {k} × {o.weights[k]}
            <input
              aria-label={k + ' weight'}
              type="range"
              min={0}
              max={10}
              value={o.weights[k]}
              onChange={(e) => update({ weights: { ...o.weights, [k]: +e.target.value } })}
            />
          </label>
        ))}
        <button className="sub" onClick={() => update({ weights: initial.weights })}>
          Reset weights
        </button>
      </details>
    </>
  )
}
export function Help() {
  return (
    <>
      <ol>
        <li>
          Open your Instagram profile, then the menu and <b>Accounts Center</b> or Meta Account
          settings.
        </li>
        <li>
          Under <b>Your information and permissions</b>, choose <b>Export your information</b> and
          create an export.
        </li>
        <li>
          Select Instagram and export to your device. Choose all available categories, a date range
          covering 2026 and <b>JSON</b>. Low media quality keeps the file smaller.
        </li>
        <li>
          Download the archive when it’s ready. Drop the ZIP or extracted folder here. Select multiple
          ZIPs together if Instagram split your export.
        </li>
      </ol>
      <p>
        Only supported JSON is read. No login, upload or media access. Some categories may be absent.
        This independent local project isn’t affiliated with Instagram.
      </p>
    </>
  )
}
