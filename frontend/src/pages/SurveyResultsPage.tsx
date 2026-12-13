import { useState } from 'react'
import { Link } from 'react-router-dom'
import data from '../data/survey.json'
import {
  summarizeSurvey,
  surveyHeadline,
  surveyLimitNote,
  surveyStarNote,
  type Survey,
  type SurveyStar,
} from '../components/hunt/surveyCopy'
import type { HuntDisposition } from '../lib/api/monotransit'

/**
 * The survey's result, readable while the backend is off (sub-13-1). Everything here comes from
 * the committed data/survey.json: no request, no spinner, no error state to show. The live hunt on
 * /hunt/frontier stays the tool; this is what the tool has found so far.
 */
const survey = data as Survey
const summary = summarizeSurvey(survey.stars)
const limitNote = surveyLimitNote(summary)

const REPORT_URL =
  'https://github.com/2daKaizen-gun/pale-blue-code/blob/main/docs/report/final-report.md'

const PAGE = 20

type Filter = HuntDisposition | 'all'

const FILTERS: { key: Filter; label: string; count: number }[] = [
  ...summary.verdicts.map((v) => ({ key: v.disposition, label: v.label, count: v.count })),
  { key: 'all', label: '전체', count: summary.searched },
]

// One labelled count with a bar against the total, so the share reads without doing arithmetic.
function CountBar({ label, count, total }: { label: string; count: number; total: number }) {
  return (
    <li className="flex flex-col gap-1">
      <span className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-cosmos-muted">{label}</span>
        <span className="shrink-0 font-mono text-cosmos-text">{count}</span>
      </span>
      <span aria-hidden className="h-1.5 overflow-hidden rounded bg-cosmos-elevated">
        <span
          className="block h-full rounded bg-cosmos-nebula"
          style={{ width: `${(count / total) * 100}%` }}
        />
      </span>
    </li>
  )
}

function StarRow({ star }: { star: SurveyStar }) {
  const strongest = star.events[0]
  return (
    <li className="flex flex-col gap-1 border-b border-cosmos-border py-3 last:border-0">
      <span className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-xs">
        <span className="text-sm text-cosmos-text">TIC {star.tic}</span>
        {star.constellation && <span className="text-cosmos-muted">{star.constellation}</span>}
        {strongest && (
          <span className="text-cosmos-muted">신호 세기 잡음의 {strongest.significance}배</span>
        )}
        {star.minRearth != null && (
          <span className="text-cosmos-muted">
            볼 수 있던 최소 크기 지구의 {star.minRearth.toFixed(1)}배
          </span>
        )}
      </span>
      <span className="text-sm text-cosmos-text opacity-80">{surveyStarNote(star)}</span>
    </li>
  )
}

export default function SurveyResultsPage() {
  const [filter, setFilter] = useState<Filter>(FILTERS[0].key)
  const [limit, setLimit] = useState(PAGE)

  // Strongest signal first; among stars without one, the file's order (sharpest curve first) holds.
  const shown = survey.stars
    .filter((s) => filter === 'all' || s.disposition === filter)
    .sort((a, b) => (b.events[0]?.significance ?? 0) - (a.events[0]?.significance ?? 0))

  return (
    // pt-12 below md: the fixed menu button would otherwise sit on top of the title.
    <div className="flex max-w-4xl flex-col gap-10 pt-12 md:pt-0">
      <header>
        <h1 className="mb-3 text-3xl font-semibold text-cosmos-text">조사 결과</h1>
        <p className="mb-4 text-lg text-cosmos-text">{surveyHeadline(summary)}</p>
        <p className="max-w-2xl text-sm leading-relaxed text-cosmos-text opacity-80">
          행성이 별 앞을 지나가면 별빛이 잠깐 어두워집니다. 자동 탐색은 이 일이 여러 번 반복돼야
          알아채기 때문에, 한 번만 지나간 행성은 놓치기 쉽습니다. 그래서 NASA 우주망원경 TESS가 찍은 별
          가운데 행성 후보 목록에 없는 작은 별을 골라, 한 번뿐인 어두워짐을 찾아봤습니다.
        </p>
      </header>

      {limitNote && (
        <section>
          <h2 className="mb-2 text-lg font-semibold text-cosmos-text">0개가 뜻하는 것</h2>
          <p className="max-w-2xl text-sm leading-relaxed text-cosmos-text opacity-80">{limitNote}</p>
        </section>
      )}

      <div className="grid gap-10 md:grid-cols-2">
        <section>
          <h2 className="mb-1 text-lg font-semibold text-cosmos-text">어느 크기까지 볼 수 있었나</h2>
          <p className="mb-4 text-sm text-cosmos-muted">
            그 크기의 행성이 지나갔다면 알아챘을 별의 수 (전체 {summary.searched}개)
          </p>
          <ul className="flex flex-col gap-3">
            {summary.reach.map((r) => (
              <CountBar
                key={r.maxRearth}
                label={`${r.label} (지구 반지름의 ${r.maxRearth}배)`}
                count={r.count}
                total={summary.searched}
              />
            ))}
          </ul>
        </section>

        <section>
          <h2 className="mb-1 text-lg font-semibold text-cosmos-text">신호가 걸린 이유</h2>
          <p className="mb-4 text-sm text-cosmos-muted">
            눈에 띄는 신호 {summary.events}개 가운데. 하나가 여러 이유에 걸리기도 합니다.
          </p>
          <ul className="flex flex-col gap-3">
            {summary.checks.map((c) => (
              <CountBar key={c.name} label={c.label} count={c.count} total={summary.events} />
            ))}
          </ul>
        </section>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-cosmos-text">별 하나씩 보기</h2>
        <div className="mb-3 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => {
                setFilter(f.key)
                setLimit(PAGE)
              }}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                filter === f.key
                  ? 'border-cosmos-nebula bg-cosmos-nebula/10 text-cosmos-text'
                  : 'border-cosmos-border bg-cosmos-surface text-cosmos-muted hover:border-cosmos-nebula/60'
              }`}
            >
              {f.label} <span className="font-mono">{f.count}</span>
            </button>
          ))}
        </div>
        <ul className="rounded-lg border border-cosmos-border bg-cosmos-surface px-4">
          {shown.slice(0, limit).map((s) => (
            <StarRow key={s.tic} star={s} />
          ))}
        </ul>
        {shown.length > limit && (
          <button
            type="button"
            onClick={() => setLimit(limit + PAGE)}
            className="mt-3 rounded border border-cosmos-border px-4 py-2 text-sm text-cosmos-muted transition-colors hover:border-cosmos-nebula hover:text-cosmos-text"
          >
            더 보기 (남은 별 {shown.length - limit}개)
          </button>
        )}
      </section>

      <section className="border-t border-cosmos-border pt-6 text-sm leading-relaxed text-cosmos-muted">
        <p className="mb-2">
          살펴본 범위: {survey.sectors.map((s) => `섹터 ${s.sector} (${s.searched}/${s.pool})`).join(', ')}
          . 섹터는 TESS가 한 번에 지켜보는 하늘 구역입니다. 여러 구역에 겹친 별은 한 번만 셌습니다.
        </p>
        <p>
          <a
            href={REPORT_URL}
            target="_blank"
            rel="noreferrer"
            className="text-cosmos-nebula underline underline-offset-4 hover:text-cosmos-text"
          >
            방법과 전체 수치는 최종 보고서에
          </a>
          {' · '}
          <Link
            to="/hunt/frontier"
            className="text-cosmos-nebula underline underline-offset-4 hover:text-cosmos-text"
          >
            직접 찾아보는 화면 (서버 필요)
          </Link>
        </p>
      </section>
    </div>
  )
}
