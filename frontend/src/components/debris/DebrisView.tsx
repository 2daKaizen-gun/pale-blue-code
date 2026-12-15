import { lazy, Suspense, useState } from 'react'
import { webglAvailable } from '../../lib/webgl'
import type { DebrisRow } from './debrisCopy'
import SceneBoundary from './SceneBoundary'

const DebrisScene = lazy(() => import('./DebrisScene'))

interface Props {
  rows: DebrisRow[]
  total: number
  epoch: string
}

/**
 * The frame around the 3D view (13-4). It decides whether there is one: without WebGL, or if
 * anything in it fails, nothing is shown and the list below is the whole page, as before.
 */
export default function DebrisView({ rows, total, epoch }: Props) {
  const [available, setAvailable] = useState(() => webglAvailable())
  if (!available) return null

  return (
    <SceneBoundary fallback={null}>
      <section>
        <h2 className="mb-3 text-lg font-semibold text-cosmos-text">지구를 도는 모습</h2>
        <div
          role="img"
          aria-label={`지구와 그 주변을 도는 로켓 몸체 ${rows.length}개. 같은 내용이 아래 목록에 있습니다.`}
          className="h-[22rem] overflow-hidden rounded-lg border border-cosmos-border bg-cosmos-bg md:h-[30rem]"
        >
          <Suspense
            fallback={<p className="p-4 text-sm text-cosmos-muted">3D 화면을 불러오는 중입니다.</p>}
          >
            <DebrisScene
              rows={rows}
              capacity={total}
              epoch={epoch}
              speed={60}
              onLost={() => setAvailable(false)}
            />
          </Suspense>
        </div>
      </section>
    </SceneBoundary>
  )
}
