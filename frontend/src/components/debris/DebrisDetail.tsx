import { FAR_KM, LOW_KM } from '../../lib/debris/disposal'
import {
  altitudeText,
  borderNote,
  debrisName,
  DIRECTION_LABEL,
  fuelText,
  reasonFor,
  speedBars,
  type DebrisRow,
} from './debrisCopy'

/**
 * The card for one rocket body (13-3): what it is, the answer, why, and the two speed changes side
 * by side. Bars carry their numbers and the chosen one is marked in words, so the comparison does
 * not depend on colour or bar length alone.
 */
export default function DebrisDetail({ row }: { row: DebrisRow }) {
  const { direction, downMs, farMs } = row.disposal
  const bars = speedBars(row.disposal)
  const note = borderNote(row)
  const fuel = fuelText(row)
  const options = [
    { key: 'down' as const, label: `아래로 (${LOW_KM.toLocaleString('en-US')} km까지)`, ms: downMs, width: bars.down },
    { key: 'far' as const, label: `멀리 (${FAR_KM.toLocaleString('en-US')} km까지)`, ms: farMs, width: bars.far },
  ]

  return (
    <section
      aria-label="고른 로켓 몸체"
      className="flex flex-col gap-4 rounded-lg border border-cosmos-border bg-cosmos-surface p-5"
    >
      <header>
        <h3 className="text-lg font-semibold text-cosmos-text">
          {debrisName(row)} <span className="font-mono text-sm text-cosmos-muted">#{row.id}</span>
        </h3>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="text-cosmos-muted">발사</dt>
          <dd className="text-cosmos-text">{row.launchYear}년</dd>
          <dt className="text-cosmos-muted">고도</dt>
          <dd className="font-mono text-cosmos-text">{altitudeText(row)}</dd>
          <dt className="text-cosmos-muted">궤도 기울기</dt>
          <dd className="font-mono text-cosmos-text">{row.incDeg}°</dd>
        </dl>
      </header>

      <div>
        <p className="mb-1 text-cosmos-text">
          답: <strong className="text-xl">{DIRECTION_LABEL[direction]}</strong>
        </p>
        <p className="text-sm leading-relaxed text-cosmos-text opacity-80">{reasonFor(row)}</p>
        {note && (
          <p className="mt-2 rounded border border-cosmos-border px-3 py-2 text-sm leading-relaxed text-cosmos-muted">
            {note}
          </p>
        )}
      </div>

      {direction !== 'leave' && (
        <div>
          <p className="mb-2 text-sm text-cosmos-muted">바꿔야 하는 속도 (약한 엔진으로 천천히 옮길 때)</p>
          <ul className="flex flex-col gap-3">
            {options.map((o) => (
              <li key={o.key} className="flex flex-col gap-1">
                <span className="flex items-baseline justify-between gap-3 text-sm">
                  <span className={o.key === direction ? 'text-cosmos-text' : 'text-cosmos-muted'}>
                    {o.label}
                    {o.key === direction && ' · 고른 쪽'}
                  </span>
                  <span className="shrink-0 font-mono text-cosmos-text">{Math.round(o.ms)} m/s</span>
                </span>
                <span aria-hidden className="h-1.5 overflow-hidden rounded bg-cosmos-elevated">
                  <span
                    className={`block h-full rounded ${o.key === direction ? 'bg-cosmos-nebula' : 'bg-cosmos-subtle'}`}
                    style={{ width: `${o.width * 100}%` }}
                  />
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {fuel && <p className="text-sm leading-relaxed text-cosmos-muted">{fuel}</p>}
    </section>
  )
}
