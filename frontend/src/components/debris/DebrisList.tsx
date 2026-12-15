import { useEffect, useRef, type KeyboardEvent } from 'react'
import {
  altitudeText,
  debrisName,
  DIRECTION_LABEL,
  DIRECTION_ORDER,
  moveIndex,
  type DebrisRow,
  type DirectionFilter,
} from './debrisCopy'
import type { Direction } from '../../lib/debris/disposal'

interface Props {
  rows: DebrisRow[]
  counts: Record<Direction, number>
  total: number
  filter: DirectionFilter
  onFilter: (f: DirectionFilter) => void
  selectedId: number | null
  onSelect: (id: number) => void
}

/**
 * Every object as a list, lowest orbit first (13-3). The way in for anyone who cannot or would
 * rather not click small points in 3D: arrow keys move the selection, Home/End jump to the ends.
 * The direction is always a word next to the object, never a colour on its own.
 */
export default function DebrisList({ rows, counts, total, filter, onFilter, selectedId, onSelect }: Props) {
  const items = useRef<(HTMLLIElement | null)[]>([])
  const listRef = useRef<HTMLUListElement>(null)
  const selectedIndex = rows.findIndex((r) => r.id === selectedId)
  const filters: { key: DirectionFilter; label: string; count: number }[] = [
    { key: 'all', label: '전체', count: total },
    ...DIRECTION_ORDER.map((d) => ({ key: d, label: DIRECTION_LABEL[d], count: counts[d] })),
  ]

  // An object picked in the 3D view may be far down the list. Only the list scrolls, never the page.
  useEffect(() => {
    const list = listRef.current
    const item = items.current[selectedIndex]
    if (!list || !item) return
    const top = item.offsetTop
    const bottom = top + item.offsetHeight
    if (top < list.scrollTop || bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = top - (list.clientHeight - item.offsetHeight) / 2
    }
  }, [selectedIndex, rows])

  function onKeyDown(e: KeyboardEvent<HTMLUListElement>) {
    const next = moveIndex(Math.max(0, selectedIndex), e.key, rows.length)
    if (next === null || next < 0) return
    e.preventDefault()
    onSelect(rows[next].id)
    items.current[next]?.focus()
  }

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-cosmos-text">하나씩 보기</h2>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="방향으로 거르기">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-pressed={filter === f.key}
            onClick={() => onFilter(f.key)}
            className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
              filter === f.key
                ? 'border-cosmos-nebula bg-cosmos-elevated text-cosmos-text'
                : 'border-cosmos-border bg-cosmos-surface text-cosmos-muted hover:border-cosmos-nebula'
            }`}
          >
            {f.label} <span className="font-mono">{f.count}</span>
          </button>
        ))}
      </div>
      <p className="mb-2 text-xs text-cosmos-muted">
        낮은 궤도부터 차례로 놓았습니다. 고른 뒤 ↑↓ 키로 옮겨 다닐 수 있습니다.
      </p>
      <ul
        ref={listRef}
        role="listbox"
        aria-label="로켓 몸체 목록"
        onKeyDown={onKeyDown}
        className="relative max-h-[26rem] overflow-y-auto rounded-lg border border-cosmos-border bg-cosmos-surface"
      >
        {rows.map((r, i) => {
          const selected = r.id === selectedId
          return (
            <li
              key={r.id}
              ref={(el) => {
                items.current[i] = el
              }}
              role="option"
              aria-selected={selected}
              tabIndex={selected || (selectedIndex < 0 && i === 0) ? 0 : -1}
              onClick={() => onSelect(r.id)}
              className={`flex cursor-pointer flex-wrap items-baseline gap-x-3 gap-y-0.5 border-b border-cosmos-border px-4 py-2 text-sm last:border-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cosmos-nebula ${
                selected ? 'bg-cosmos-elevated' : 'hover:bg-cosmos-elevated'
              }`}
            >
              <span className="text-cosmos-text">{debrisName(r)}</span>
              <span className="font-mono text-xs text-cosmos-muted">#{r.id}</span>
              <span className="font-mono text-xs text-cosmos-muted">{altitudeText(r)}</span>
              <span className="ml-auto text-cosmos-text">
                {DIRECTION_LABEL[r.disposal.direction]}
                {r.disposal.borderline && <span className="text-cosmos-muted"> · 기준에 따라 다름</span>}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
