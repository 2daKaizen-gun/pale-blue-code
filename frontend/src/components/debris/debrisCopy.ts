import {
  BORDER_KM,
  chooseDisposal,
  FAR_KM,
  LOW_KM,
  PUSH,
  pushFuelKg,
  ROCKET_KG,
  type Direction,
  type Disposal,
  type RocketKind,
} from '../../lib/debris/disposal'
import type { Speed } from '../../lib/debris/scene'

/**
 * Words and numbers for the /debris page (13-3), kept apart from React so they can be tested.
 *
 * Every count comes from the committed snapshot, never typed into a sentence. The direction is
 * always written out, so nothing depends on colour alone. "Burn up" is not used anywhere: a rocket
 * body of 1.4 t may not burn up completely.
 */

export interface DebrisItem {
  id: number
  kind: RocketKind
  launchYear: number
  perigeeKm: number
  apogeeKm: number
  ecc: number
  incDeg: number
  raanDeg: number
  argpDeg: number
  meanAnomalyDeg: number
}

export interface DebrisSnapshot {
  source: string
  /** Common epoch of every position in the file, ISO 8601 UTC. */
  epoch: string
  skippedElongated: number
  items: DebrisItem[]
}

export interface DebrisRow extends DebrisItem {
  disposal: Disposal
}

export type DirectionFilter = Direction | 'all'

export const DIRECTION_ORDER: readonly Direction[] = ['down', 'far', 'leave']

export const DIRECTION_LABEL: Record<Direction, string> = {
  down: '아래로',
  far: '멀리',
  leave: '그냥 두기',
}

/** For the 3D view (13-4). Always next to the word and the count, never on its own. */
export const DIRECTION_COLOR: Record<Direction, string> = {
  down: '#fbbf24',
  far: '#a78bfa',
  leave: '#f8fafc',
}

const km = (n: number) => Math.round(n).toLocaleString('en-US')
const ms = (n: number) => `${Math.round(n).toLocaleString('en-US')} m/s`

/** One line per direction, for the filter and the page's opening. */
export const DIRECTION_SUMMARY: Record<Direction, string> = {
  down: `${km(LOW_KM)} km까지 낮추면, 나머지는 공기 저항이 끌어내립니다.`,
  far: `보호 구역(2,000 km까지) 바깥인 ${km(FAR_KM)} km로 올립니다.`,
  leave: `이미 ${km(LOW_KM)} km보다 낮게 지나가서, 공기 저항이 알아서 끌어내립니다.`,
}

/** Each object with its answer, lowest orbit first: reading down the list, "down" turns into "far". */
export function withDisposal(items: readonly DebrisItem[]): DebrisRow[] {
  return items
    .map((item) => ({ ...item, disposal: chooseDisposal(item.perigeeKm, item.apogeeKm) }))
    .sort((a, b) => a.disposal.altitudeKm - b.disposal.altitudeKm || a.id - b.id)
}

export function countByDirection(rows: readonly DebrisRow[]): Record<Direction, number> {
  const counts: Record<Direction, number> = { down: 0, far: 0, leave: 0 }
  for (const r of rows) counts[r.disposal.direction] += 1
  return counts
}

export function filterRows(rows: readonly DebrisRow[], filter: DirectionFilter): DebrisRow[] {
  return filter === 'all' ? [...rows] : rows.filter((r) => r.disposal.direction === filter)
}

export function headline(rows: readonly DebrisRow[]): string {
  const c = countByDirection(rows)
  const parts = DIRECTION_ORDER.map((d) => `${DIRECTION_LABEL[d]} ${c[d]}개`).join(', ')
  return `오래된 로켓 몸체 ${rows.length}개: ${parts}`
}

export function debrisName(item: Pick<DebrisItem, 'kind'>): string {
  return `${item.kind} 로켓 몸체`
}

export function altitudeText(item: Pick<DebrisItem, 'perigeeKm' | 'apogeeKm'>): string {
  return item.perigeeKm === item.apogeeKm
    ? `${km(item.perigeeKm)} km`
    : `${km(item.perigeeKm)}~${km(item.apogeeKm)} km`
}

/** Why this answer, in one sentence. */
export function reasonFor(row: DebrisRow): string {
  const { direction, altitudeKm, downMs, farMs } = row.disposal
  if (direction === 'leave') {
    return `가장 낮을 때 ${km(row.perigeeKm)} km까지 내려옵니다. ${km(LOW_KM)} km보다 낮아서 공기 저항이 알아서 끌어내리니, 힘을 들일 필요가 없습니다.`
  }
  const down = `${km(LOW_KM)} km까지 낮추기(${ms(downMs)})`
  const far = `${km(FAR_KM)} km까지 올리기(${ms(farMs)})`
  const [cheap, dear] = direction === 'down' ? [down, far] : [far, down]
  return `평균 고도 약 ${km(altitudeKm)} km에서는 ${cheap}가 ${dear}보다 속도를 덜 바꿔도 됩니다.`
}

/** Only for objects in the band where the published criteria disagree. */
export function borderNote(row: DebrisRow): string | null {
  if (!row.disposal.borderline) return null
  return `${km(BORDER_KM[0])}~${km(BORDER_KM[1])} km는 기준에 따라 답이 갈리는 높이입니다. 이 계산은 약 ${km(BORDER_KM[0])} km부터 멀리 보내는 쪽을 고르고, NASA 지침은 약 ${km(BORDER_KM[1])} km를 경계로 봅니다.`
}

/** Fuel for the chosen direction, or why there is no number. Null when it is left alone. */
export function fuelText(row: DebrisRow): string | null {
  const { direction, downMs, farMs } = row.disposal
  if (direction === 'leave') return null
  const mass = ROCKET_KG[row.kind]
  if (mass === null) return '무게를 확인하지 못해서 연료는 계산하지 않았습니다.'
  const kg = pushFuelKg(mass, direction === 'down' ? downMs : farMs)
  return `만지지 않고 엔진 분사로 밀면, 청소 위성의 연료가 약 ${Math.round(kg)} kg 듭니다 (로켓 몸체 ${km(mass)} kg 기준).`
}

/** Widths (0 to 1) of the two speed bars, the larger one full. */
export function speedBars(d: Pick<Disposal, 'downMs' | 'farMs'>): { down: number; far: number } {
  const max = Math.max(d.downMs, d.farMs)
  return max === 0 ? { down: 0, far: 0 } : { down: d.downMs / max, far: d.farMs / max }
}

export function epochText(epoch: string): string {
  const d = new Date(epoch)
  return `${d.getUTCFullYear()}년 ${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 기준`
}

export function speedLabel(speed: Speed): string {
  return speed === 0 ? '멈춤' : `1초에 ${speed / 60}분`
}

/** Under the 3D view: what is true to scale in it, and what is not. */
export function viewNotes(epoch: string): string[] {
  return [
    '고도는 지구와 같은 비율로 그렸습니다. 점은 잘 보이게 키워서 실제 크기와 다릅니다.',
    `${epochText(epoch)} 궤도로 계산한 모습이며, 지금 위치가 아닙니다.`,
  ]
}

/** Shown on the page at all times, not hidden behind a click. */
export function limits(snapshot: Pick<DebrisSnapshot, 'skippedElongated'>): string[] {
  return [
    '원 궤도와 약한 엔진을 가정한 교육용 근사 계산입니다. 실제 계획이 아닙니다.',
    `연료는 분사의 ${Math.round(PUSH.hitRatio * 100)}%가 잔해에 맞고 청소 위성이 ${km(PUSH.cleanerKg)} kg이라고 가정했습니다. 잔해까지 찾아가는 연료, 잔해의 회전, 충돌 위험은 빠져 있습니다.`,
    '아래로 보낸 큰 로켓 몸체는 일부가 땅까지 떨어질 수 있어서, 실제로는 사람이 없는 바다로 유도해야 합니다.',
    '멀리 보낸 잔해는 사라지지 않고 그 높이에 계속 남습니다.',
    '잔해는 쏘아 올린 나라의 것이어서, 다른 나라가 허락 없이 치울 수 없습니다.',
    `궤도가 길쭉한 ${snapshot.skippedElongated}개는 이 규칙이 맞지 않아 뺐습니다.`,
  ]
}

/** Arrow keys in the list: where the selection moves, clamped to the list. -1 when the list is empty. */
export function moveIndex(current: number, key: string, length: number): number | null {
  if (length === 0) return -1
  const step: Record<string, number> = {
    ArrowDown: 1,
    ArrowUp: -1,
    PageDown: 10,
    PageUp: -10,
    Home: -Infinity,
    End: Infinity,
  }
  if (!(key in step)) return null
  return Math.min(length - 1, Math.max(0, current + step[key]))
}
