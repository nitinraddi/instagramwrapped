import { useState } from 'react'
import type { Stats } from './metrics'
import { save } from './export'
export function Compare({ data }: { data: Stats }) {
  const [result, set] = useState('')
  const messages = (data.types.dm || 0) + (data.types.in_dm || 0)
  const values = [
    data.hours.slice(0, 5).reduce((v, n) => v + n, 0) / Math.max(1, data.total),
    Object.keys(data.days).length / 365,
    (data.types.dm || 0) / Math.max(1, messages),
  ].map((n) => Math.round(n * 10))
  return (
    <>
      <p>
        Exchange summaries with a friend. Each contains only three scores from 0–10 for late nights,
        active days and your share of messages sent.
      </p>
      <button
        className="action"
        onClick={() =>
          save(
            new Blob([JSON.stringify({ version: 1, values })], { type: 'application/json' }),
            'my-rhythm.json',
          )
        }
      >
        Save my summary
      </button>
      <label className="filelabel">
        Choose their summary
        <input
          type="file"
          accept=".json"
          onChange={async (e) => {
            try {
              const file = e.target.files?.[0]
              if (!file || file.size > 512) throw Error()
              const other = JSON.parse(await file.text())
              if (
                other.version !== 1 ||
                !Array.isArray(other.values) ||
                other.values.length !== 3 ||
                !other.values.every(
                  (x: unknown) => typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= 10,
                )
              )
                throw Error()
              const score = Math.round(
                100 - (values.reduce((v, n, i) => v + Math.abs(n - other.values[i]), 0) * 100) / 30,
              )
              set(
                score +
                  '% · ' +
                  (score > 80 ? 'Same wavelength' : score > 50 ? 'Remix partners' : 'Opposite orbits'),
              )
            } catch {
              set('Choose a valid Wrapped summary.')
            }
          }}
        />
      </label>
      {result && <div className="compare">{result}</div>}
      <p>
        Just for fun. We subtract the average gap in the three scores from 100%. Missing activity counts
        as zero.
      </p>
    </>
  )
}
