import type { HuntDisposition } from '../../lib/api/monotransit'
import { EARTH_MAX_REARTH } from './earthSizeCopy'
import { DISCRIMINATOR_LABEL, DISPOSITION_ORDER, STAR_VERDICT } from './monotransitCopy'

/**
 * The finished survey, read from the committed `data/survey.json` (scripts/export_survey.py)
 * instead of the backend, so the project's one result can be read while the server is off (13-1).
 *
 * Pure and unit-tested like its neighbours. Every number is counted from the file, never typed
 * into a sentence, and "nothing here" always travels with how small a planet could have been seen.
 */

export interface SurveyEvent {
  significance: number
  /** Names of the checks this event failed (keys of DISCRIMINATOR_LABEL). */
  failed: string[]
}

export interface SurveyStar {
  tic: number
  /** Sector pools the star was drawn from. One star can be in several; it is searched once. */
  sectors: number[]
  constellation: string | null
  radius: number | null
  disposition: HuntDisposition
  /** Significant events only, strongest first. */
  events: SurveyEvent[]
  /** Smallest planet this star's curve could have shown, in Earth radii. */
  minRearth: number | null
}

export interface Survey {
  sectors: { sector: number; pool: number; searched: number }[]
  stars: SurveyStar[]
}

/** Size steps of the sensitivity table, the same edges as the final report's section 5. */
const SIZE_STEPS: { maxRearth: number; label: string }[] = [
  { maxRearth: EARTH_MAX_REARTH, label: '지구' },
  { maxRearth: 2, label: '슈퍼지구' },
  { maxRearth: 4, label: '준해왕성' },
  { maxRearth: 6, label: '해왕성' },
  { maxRearth: 11.2, label: '토성' },
  { maxRearth: 22.4, label: '목성의 2배' },
]

export interface SurveySummary {
  searched: number
  candidates: number
  events: number
  /** Stars per verdict, closest-to-a-candidate first; verdicts that never occurred are left out. */
  verdicts: { disposition: HuntDisposition; label: string; count: number }[]
  /** How often each check caught an event. One event can fail several, so these sum past `events`. */
  checks: { name: string; label: string; count: number }[]
  /** Stars whose curve could have shown a planet of at most this size. */
  reach: { maxRearth: number; label: string; count: number }[]
  medianRearth: number | null
}

function median(values: number[]): number | null {
  if (!values.length) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

export function summarizeSurvey(stars: SurveyStar[]): SurveySummary {
  const withVerdict = (d: HuntDisposition) => stars.filter((s) => s.disposition === d).length
  const events = stars.flatMap((s) => s.events)
  const reaches = stars.map((s) => s.minRearth).filter((r): r is number => r != null)

  return {
    searched: stars.length,
    candidates: withVerdict('candidate'),
    events: events.length,
    verdicts: DISPOSITION_ORDER.map((d) => ({
      disposition: d,
      label: STAR_VERDICT[d],
      count: withVerdict(d),
    })).filter((v) => v.count > 0),
    checks: Object.keys(DISCRIMINATOR_LABEL)
      .map((name) => ({
        name,
        label: DISCRIMINATOR_LABEL[name],
        count: events.filter((e) => e.failed.includes(name)).length,
      }))
      .filter((c) => c.count > 0)
      .sort((a, b) => b.count - a.count),
    reach: SIZE_STEPS.map((step) => ({
      ...step,
      count: reaches.filter((r) => r <= step.maxRearth).length,
    })),
    medianRearth: median(reaches),
  }
}

/** The result in one line. A surviving candidate is named as a candidate, never as a planet. */
export function surveyHeadline(s: SurveySummary): string {
  const found = `별 ${s.searched}개를 살펴봤고, 눈에 띄는 신호 ${s.events}개가 나왔습니다.`
  return s.candidates > 0
    ? `${found} 검사를 모두 통과한 후보는 ${s.candidates}개입니다.`
    : `${found} 모두 검사에서 걸러져, 남은 후보는 0개입니다.`
}

/** What a zero does and does not mean. Null when something survived: then it is not a zero. */
export function surveyLimitNote(s: SurveySummary): string | null {
  if (s.candidates > 0 || s.medianRearth == null) return null
  const earth = s.reach[0].count
  return (
    `“이 별들에 행성이 없다”는 뜻이 아닙니다. 별빛이 얼마나 고른지에 따라 볼 수 있는 크기가 다릅니다. ` +
    `지구 크기까지 볼 수 있었던 별은 ${earth}개이고, 가운데 순위의 별은 지구 반지름의 ` +
    `${s.medianRearth.toFixed(1)}배까지였습니다. 그보다 작은 행성이나, 관측하는 동안 별 앞을 지나지 않은 ` +
    `행성은 있어도 보이지 않습니다.`
  )
}

/** One star's outcome as a sentence: what was seen, and why it did not stand. */
export function surveyStarNote(star: SurveyStar): string {
  switch (star.disposition) {
    case 'candidate':
      return '검사를 모두 통과한 후보입니다. 확정하려면 추가 관측이 필요합니다.'
    case 'rejected': {
      const reasons = (star.events[0]?.failed ?? []).map((f) => DISCRIMINATOR_LABEL[f] ?? f)
      return `뚜렷한 신호가 있었지만 검사에서 걸렸습니다: ${reasons.join(', ')}`
    }
    case 'held':
      return '신호가 있었지만 비교할 관측이 모자라 판단을 보류했습니다.'
    case 'insignificant':
      return '약한 신호가 있었지만 잡음과 구별되지 않았습니다.'
    case 'no_event':
      return '행성이 지나간 것 같은 신호가 없었습니다.'
    case 'not_fetched':
      return '아직 살펴보지 않은 별입니다.'
  }
}
