import { describe, it, expect } from 'vitest'
import data from '../../data/debris.json'
import { SPEEDS } from '../../lib/debris/scene'
import {
  altitudeText,
  borderNote,
  countByDirection,
  debrisName,
  DIRECTION_LABEL,
  DIRECTION_SUMMARY,
  epochText,
  filterRows,
  fuelText,
  headline,
  limits,
  moveIndex,
  reasonFor,
  speedBars,
  speedLabel,
  viewNotes,
  withDisposal,
  type DebrisItem,
  type DebrisSnapshot,
} from './debrisCopy'

const snapshot = data as DebrisSnapshot
const rows = withDisposal(snapshot.items)

const item = (over: Partial<DebrisItem> = {}): DebrisItem => ({
  id: 1,
  kind: 'SL-8',
  launchYear: 1975,
  perigeeKm: 760,
  apogeeKm: 760,
  ecc: 0,
  incDeg: 74,
  raanDeg: 0,
  argpDeg: 0,
  meanAnomalyDeg: 0,
  ...over,
})
const row = (over: Partial<DebrisItem> = {}) => withDisposal([item(over)])[0]

describe('counts come from the snapshot', () => {
  it('391 objects: 291 down, 93 far, 7 left alone, said in words', () => {
    expect(countByDirection(rows)).toEqual({ down: 291, far: 93, leave: 7 })
    expect(headline(rows)).toBe('오래된 로켓 몸체 391개: 아래로 291개, 멀리 93개, 그냥 두기 7개')
  })

  it('lists the lowest orbit first, and filters by direction', () => {
    const alts = rows.map((r) => r.disposal.altitudeKm)
    expect(alts).toEqual([...alts].sort((a, b) => a - b))
    expect(filterRows(rows, 'far')).toHaveLength(93)
    expect(filterRows(rows, 'far').every((r) => r.disposal.direction === 'far')).toBe(true)
    expect(filterRows(rows, 'all')).toHaveLength(391)
  })

  it('dates the data by its common epoch', () => {
    expect(epochText(snapshot.epoch)).toBe('2026년 12월 13일 기준')
  })
})

describe('one object', () => {
  it('names the rocket and its altitude range', () => {
    expect(debrisName(item({ kind: 'SL-14' }))).toBe('SL-14 로켓 몸체')
    expect(altitudeText(item({ perigeeKm: 1358, apogeeKm: 1512 }))).toBe('1,358~1,512 km')
    expect(altitudeText(item())).toBe('760 km')
  })

  it('gives the reason with both speed changes, cheaper first', () => {
    expect(reasonFor(row())).toBe(
      '평균 고도 약 760 km에서는 550 km까지 낮추기(112 m/s)가 2,050 km까지 올리기(596 m/s)보다 속도를 덜 바꿔도 됩니다.',
    )
    expect(reasonFor(row({ perigeeKm: 1600, apogeeKm: 1600 }))).toMatch(/^평균 고도 약 1,600 km에서는 2,050 km까지 올리기\(191 m\/s\)가/)
    expect(reasonFor(row({ perigeeKm: 540, apogeeKm: 900 }))).toMatch(/^가장 낮을 때 540 km까지/)
  })

  it('marks only the 5 objects where the criteria disagree', () => {
    expect(rows.filter((r) => borderNote(r) !== null)).toHaveLength(5)
    expect(borderNote(row({ perigeeKm: 1300, apogeeKm: 1300 }))).toContain('NASA 지침은 약 1,400 km')
    expect(borderNote(row())).toBeNull()
  })

  it('gives fuel for SL-8, says why there is none for SL-14, and none when left alone', () => {
    expect(fuelText(row())).toContain('약 32 kg')
    expect(fuelText(row({ kind: 'SL-14' }))).toBe('무게를 확인하지 못해서 연료는 계산하지 않았습니다.')
    expect(fuelText(row({ perigeeKm: 500, apogeeKm: 600 }))).toBeNull()
  })

  it('scales the two speed bars to the larger one', () => {
    expect(speedBars({ downMs: 100, farMs: 400 })).toEqual({ down: 0.25, far: 1 })
    expect(speedBars({ downMs: 0, farMs: 0 })).toEqual({ down: 0, far: 0 })
  })
})

describe('what the page must say', () => {
  const all = [
    ...Object.values(DIRECTION_LABEL),
    ...Object.values(DIRECTION_SUMMARY),
    ...limits(snapshot),
    ...rows.flatMap((r) => [reasonFor(r), borderNote(r) ?? '', fuelText(r) ?? '']),
  ].join('\n')

  it('states every limit, including that debris is not ours to remove', () => {
    const text = limits(snapshot).join('\n')
    for (const must of ['근사 계산', '47%', '800 kg', '바다', '그 높이에 계속 남습니다', '허락 없이', '4개']) {
      expect(text).toContain(must)
    }
  })

  it('never says the debris burns up', () => {
    expect(all).not.toMatch(/타서|태우|불타|소각/)
  })
})

describe('the 3D view in words', () => {
  it('says the dots are not to scale and the positions are not live', () => {
    const text = viewNotes(snapshot.epoch).join('\n')
    for (const must of ['지구와 같은 비율', '실제 크기와 다릅니다', '2026년 12월 13일', '지금 위치가 아닙니다']) {
      expect(text).toContain(must)
    }
  })

  it('names every speed', () => {
    expect(SPEEDS.map(speedLabel)).toEqual(['멈춤', '1초에 1분', '1초에 5분', '1초에 20분'])
  })
})

describe('moveIndex', () => {
  it('moves one, ten, or to either end, and stops at the edges', () => {
    expect(moveIndex(0, 'ArrowDown', 5)).toBe(1)
    expect(moveIndex(0, 'ArrowUp', 5)).toBe(0)
    expect(moveIndex(2, 'PageDown', 5)).toBe(4)
    expect(moveIndex(3, 'Home', 5)).toBe(0)
    expect(moveIndex(0, 'End', 5)).toBe(4)
  })

  it('ignores other keys, and has nowhere to go in an empty list', () => {
    expect(moveIndex(1, 'a', 5)).toBeNull()
    expect(moveIndex(0, 'ArrowDown', 0)).toBe(-1)
  })
})
