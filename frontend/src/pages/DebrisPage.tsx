import { useMemo, useState } from 'react'
import data from '../data/debris.json'
import DebrisDetail from '../components/debris/DebrisDetail'
import DebrisList from '../components/debris/DebrisList'
import DebrisView from '../components/debris/DebrisView'
import {
  countByDirection,
  DIRECTION_LABEL,
  DIRECTION_ORDER,
  DIRECTION_SUMMARY,
  epochText,
  filterRows,
  headline,
  limits,
  withDisposal,
  type DebrisSnapshot,
  type DirectionFilter,
} from '../components/debris/debrisCopy'

/**
 * /debris — what is floating around the pale blue dot, and where should it go? (Phase 13)
 *
 * Reads only the committed snapshot, no server. The 3D view (13-4) is an addition: without WebGL it
 * is left out and the list is the whole page.
 */

const snapshot = data as DebrisSnapshot
const rows = withDisposal(snapshot.items)
const counts = countByDirection(rows)
// Open on an object that needs moving, so the first card shows the comparison, not "leave it".
const firstMoved = rows.find((r) => r.disposal.direction !== 'leave') ?? rows[0]

export default function DebrisPage() {
  const [filter, setFilter] = useState<DirectionFilter>('all')
  const [selectedId, setSelectedId] = useState<number>(firstMoved.id)
  const [follow, setFollow] = useState(false)
  const shown = useMemo(() => filterRows(rows, filter), [filter])
  const selected = rows.find((r) => r.id === selectedId) ?? rows[0]

  // Picked by name, the object may be behind the Earth, so the 3D view goes and finds it. Picked by
  // its dot, it is already in sight and the view stays as it is.
  function selectFromList(id: number) {
    setSelectedId(id)
    setFollow(true)
  }

  // A filter that hides the selected object moves the selection to the first one it shows.
  function changeFilter(f: DirectionFilter) {
    setFilter(f)
    const next = filterRows(rows, f)
    if (!next.some((r) => r.id === selectedId) && next.length > 0) setSelectedId(next[0].id)
  }

  return (
    <div className="flex max-w-4xl flex-col gap-10 break-keep">
      <header>
        <h1 className="mb-3 text-3xl font-semibold text-cosmos-text">지구 주변</h1>
        <p className="mb-4 text-lg text-cosmos-text">{headline(rows)}</p>
        <p className="max-w-2xl text-sm leading-relaxed text-cosmos-text opacity-80">
          지구 주변에는 수십 년 전에 쏘아 올린 로켓의 몸체가 아직 돌고 있습니다. 공개된 처리 기준을
          SL-8과 SL-14 로켓의 몸체 {rows.length}개에 적용해서, 하나씩 어디로 보내야 하는지
          계산했습니다. 새로운 청소 방법이 아니라, 이미 있는 기준을 실제 잔해에 대어 본 것입니다.
        </p>
      </header>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-cosmos-text">세 가지 답</h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {DIRECTION_ORDER.map((d) => (
            <li key={d} className="rounded-lg border border-cosmos-border bg-cosmos-surface p-4">
              <p className="mb-1 flex items-baseline justify-between gap-2">
                <span className="font-semibold text-cosmos-text">{DIRECTION_LABEL[d]}</span>
                <span className="font-mono text-cosmos-text">{counts[d]}개</span>
              </p>
              <p className="text-sm leading-relaxed text-cosmos-muted">{DIRECTION_SUMMARY[d]}</p>
            </li>
          ))}
        </ul>
      </section>

      <DebrisView
        rows={shown}
        total={rows.length}
        epoch={snapshot.epoch}
        selected={selected}
        onSelect={setSelectedId}
        follow={follow}
        onFollow={setFollow}
      />

      {/* Side by side from md up; on a phone the card follows the (height-capped) list. */}
      <div className="grid items-start gap-6 md:grid-cols-2">
        <DebrisList
          rows={shown}
          counts={counts}
          total={rows.length}
          filter={filter}
          onFilter={changeFilter}
          selectedId={selectedId}
          onSelect={selectFromList}
        />
        <div className="md:sticky md:top-8 md:mt-11">
          <DebrisDetail row={selected} />
        </div>
      </div>

      <footer className="border-t border-cosmos-border pt-6 text-sm leading-relaxed text-cosmos-muted">
        <p className="mb-3">
          궤도 자료:{' '}
          <a
            href="https://celestrak.org/"
            target="_blank"
            rel="noreferrer"
            className="text-cosmos-nebula underline underline-offset-4 hover:text-cosmos-text"
          >
            CelesTrak
          </a>
          , {epochText(snapshot.epoch)}. 교육용 근사 계산입니다.
        </p>
        <ul className="flex list-disc flex-col gap-1 pl-5">
          {limits(snapshot).map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </footer>
    </div>
  )
}
