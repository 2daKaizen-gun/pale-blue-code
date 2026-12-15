import { lazy, Suspense, useState } from 'react'
import { initialSpeed, SPEEDS, type Speed } from '../../lib/debris/scene'
import { webglAvailable } from '../../lib/webgl'
import {
  altitudeText,
  countByDirection,
  debrisName,
  DIRECTION_COLOR,
  DIRECTION_LABEL,
  DIRECTION_ORDER,
  speedLabel,
  viewNotes,
  type DebrisRow,
} from './debrisCopy'
import SceneBoundary from './SceneBoundary'

const DebrisScene = lazy(() => import('./DebrisScene'))

interface Props {
  rows: DebrisRow[]
  total: number
  epoch: string
  selected: DebrisRow
  onSelect: (id: number) => void
}

/**
 * The frame around the 3D view (13-4): time controls, what the colours mean, and what the picture
 * does not show. It also decides whether there is a view at all: without WebGL, or if anything in
 * it fails, nothing is shown and the list below is the whole page, as before.
 */
export default function DebrisView({ rows, total, epoch, selected, onSelect }: Props) {
  const [available, setAvailable] = useState(() => webglAvailable())
  const [speed, setSpeed] = useState<Speed>(() =>
    initialSpeed(window.matchMedia('(prefers-reduced-motion: reduce)').matches),
  )
  if (!available) return null
  const counts = countByDirection(rows)

  return (
    <SceneBoundary fallback={null}>
      <section>
        <h2 className="mb-3 text-lg font-semibold text-cosmos-text">지구를 도는 모습</h2>
        <p className="mb-3 text-sm text-cosmos-muted">
          끌면 지구가 돌아가고, 점을 누르면 그 로켓 몸체의 궤도와 설명이 나옵니다.
        </p>
        <div className="h-[22rem] overflow-hidden rounded-lg border border-cosmos-border bg-cosmos-bg md:h-[30rem]">
          <Suspense
            fallback={<p className="p-4 text-sm text-cosmos-muted">3D 화면을 불러오는 중입니다.</p>}
          >
            <DebrisScene
              rows={rows}
              capacity={total}
              epoch={epoch}
              selected={selected}
              onSelect={onSelect}
              speed={speed}
              onLost={() => setAvailable(false)}
            />
          </Suspense>
        </div>

        {/* The card may be off screen below, so the picked object is named here too. */}
        <p className="mt-3 text-sm text-cosmos-text">
          고른 것: {debrisName(selected)}{' '}
          <span className="font-mono text-cosmos-muted">
            #{selected.id} {altitudeText(selected)}
          </span>{' '}
          <span className="whitespace-nowrap">· {DIRECTION_LABEL[selected.disposal.direction]}</span>
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="시간 빠르기">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={speed === s}
                onClick={() => setSpeed(s)}
                className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                  speed === s
                    ? 'border-cosmos-nebula bg-cosmos-elevated text-cosmos-text'
                    : 'border-cosmos-border bg-cosmos-surface text-cosmos-muted hover:border-cosmos-nebula'
                }`}
              >
                {speedLabel(s)}
              </button>
            ))}
          </div>
          <ul aria-label="점의 색" className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-cosmos-text">
            {DIRECTION_ORDER.filter((d) => counts[d] > 0).map((d) => (
              <li key={d} className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: DIRECTION_COLOR[d] }}
                />
                {DIRECTION_LABEL[d]} {counts[d]}개
              </li>
            ))}
          </ul>
        </div>

        <ul className="mt-4 flex flex-col gap-1 text-sm leading-relaxed text-cosmos-muted">
          {viewNotes(epoch).map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </section>
    </SceneBoundary>
  )
}
