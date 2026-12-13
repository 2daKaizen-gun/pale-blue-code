import { describe, it, expect } from 'vitest'
import data from '../../data/survey.json'
import {
  summarizeSurvey,
  surveyHeadline,
  surveyLimitNote,
  surveyStarNote,
  type Survey,
  type SurveyStar,
} from './surveyCopy'

const survey = data as Survey

const star = (over: Partial<SurveyStar>): SurveyStar => ({
  tic: 1,
  sectors: [103],
  constellation: 'Lyra',
  radius: 0.2,
  disposition: 'no_event',
  events: [],
  minRearth: 1,
  ...over,
})

/**
 * The committed file and docs/report/final-report.md must tell the same story. If more stars are
 * searched and the file is exported again, this fails on purpose: update the report, or say on the
 * page that it has moved past the report. Do not just change the numbers here.
 */
describe('the committed survey matches the final report', () => {
  const s = summarizeSurvey(survey.stars)

  it('328 stars, 55 significant events, 0 candidates', () => {
    expect(s.searched).toBe(328)
    expect(s.events).toBe(55)
    expect(s.candidates).toBe(0)
  })

  it('verdicts per star (section 4)', () => {
    expect(s.verdicts.map((v) => [v.disposition, v.count])).toEqual([
      ['rejected', 53],
      ['insignificant', 138],
      ['no_event', 137],
    ])
  })

  it('which check caught how many events (section 4)', () => {
    expect(s.checks.map((c) => [c.name, c.count])).toEqual([
      ['symmetry', 48],
      ['edge', 44],
      ['coherence', 6],
      ['flare', 3],
      ['baseline', 2],
    ])
  })

  it('sensitivity (section 5)', () => {
    expect(s.reach.map((r) => r.count)).toEqual([22, 53, 133, 185, 258, 308])
    expect(s.medianRearth?.toFixed(1)).toBe('4.7')
  })

  it('searched and pooled stars per sector (section 4)', () => {
    expect(survey.sectors.map((x) => [x.sector, x.searched, x.pool])).toEqual([
      [102, 26, 100],
      [103, 100, 100],
      [104, 100, 100],
      [105, 100, 100],
      [106, 12, 100],
    ])
  })

  it('no star is listed twice, and every significant event failed at least one check', () => {
    expect(new Set(survey.stars.map((x) => x.tic)).size).toBe(survey.stars.length)
    expect(survey.stars.flatMap((x) => x.events).every((e) => e.failed.length > 0)).toBe(true)
  })
})

describe('survey sentences', () => {
  it('a zero is stated with its counts and its limits', () => {
    const s = summarizeSurvey(survey.stars)
    expect(surveyHeadline(s)).toMatch(/328개.*55개.*0개/)
    expect(surveyLimitNote(s)).toMatch(/뜻이 아닙니다.*22개.*4\.7배/)
  })

  it('a survivor is called a candidate, never a planet, and drops the zero note', () => {
    const s = summarizeSurvey([star({ disposition: 'candidate' })])
    expect(surveyHeadline(s)).toMatch(/후보는 1개/)
    expect(surveyHeadline(s)).not.toMatch(/행성/)
    expect(surveyLimitNote(s)).toBeNull()
  })

  it('a rejected star says which checks its strongest event failed', () => {
    const note = surveyStarNote(
      star({
        disposition: 'rejected',
        events: [
          { significance: 41.3, failed: ['symmetry'] },
          { significance: 6, failed: ['flare'] },
        ],
      }),
    )
    expect(note).toMatch(/비대칭/)
    expect(note).not.toMatch(/플레어/)
  })

  it('an empty survey does not crash or invent a median', () => {
    const s = summarizeSurvey([])
    expect(s.medianRearth).toBeNull()
    expect(surveyLimitNote(s)).toBeNull()
  })
})
