import { Link } from 'react-router-dom'
import SingleTransitHunt from '../components/hunt/SingleTransitHunt'

/**
 * The frontier front door (rebuilt 2026-08-06). It used to be a maze: a menu of five links —
 * "어느 하늘을 사냥할까요?" over Kepler, TESS, the single-transit hunt, the pool, and a demo — with
 * six competing words and no story, so a newcomer could not tell which was which or where to start.
 *
 * Now it is one narrated page with the honest north star up top. The single-transit hunt — the
 * thing the machines actually miss — runs INLINE (the sub-11-12 disk memo makes it an instant
 * read, so the entry page shows real results, not a spinner). Below it: which stars we aimed at
 * and why, then "how we got here" — the repeating-signal hunt and the teaching demo, framed as the
 * road that led here, not rival hunts. Deliberately NOT in phases.ts (the frontier/roadmap split).
 */

// The paths that led to the single-transit hunt — demoted from rival front doors to "how we got
// here". The repeating-signal hunt is what the machines already do well; the demo is where the
// discriminators were learned on known stars. Context for the real hunt above, not competition.
interface PriorStep {
  to: string
  emoji: string
  title: string
  body: string
}

const PRIOR_STEPS: PriorStep[] = [
  {
    to: '/hunt/frontier/kepler',
    emoji: '🔭',
    title: '반복 신호 찾기: Kepler',
    body: '하늘의 한 구역을 4년 동안 관측한 데이터입니다. 여러 번 반복되는 통과를 찾습니다. 관측 기간이 길어서 검사가 가장 정확합니다.',
  },
  {
    to: '/hunt/frontier/tess',
    emoji: '🛰️',
    title: '반복 신호 찾기: TESS',
    body: '하늘 거의 전체를 관측한 데이터입니다. 한 구역을 27일만 봐서 통과 횟수가 적기 때문에, 강한 신호도 통과가 몇 번뿐이면 “잠정”으로 표시합니다.',
  },
  {
    to: '/hunt',
    emoji: '📖',
    title: '알려진 예제로 배우기',
    body: '이미 카탈로그에 있는 별로 검사 방법을 연습합니다. 새로운 발견이 아니라, 신호를 어떻게 판정하는지 배우는 곳입니다.',
  },
]

export default function FrontierHubPage() {
  return (
    <div className="flex flex-col gap-10">
      {/* The real hunt, inline and live — the honest north star leads. */}
      <SingleTransitHunt />

      {/* Which stars, and why these — the pool triage, as context for the hunt above. */}
      <section>
        <Link
          to="/hunt/pool"
          className="group flex items-center justify-between gap-3 rounded-lg border border-cosmos-border bg-cosmos-surface px-5 py-3 transition-colors hover:border-cosmos-nebula hover:bg-cosmos-elevated"
        >
          <span className="flex items-center gap-3">
            <span className="text-xl" aria-hidden>🎯</span>
            <span>
              <span className="text-sm font-semibold text-cosmos-text">이 별들을 고른 이유</span>
              <span className="ml-2 font-mono text-[11px] text-cosmos-muted">
                작은 별일수록 작은 행성까지 볼 수 있습니다 →
              </span>
            </span>
          </span>
        </Link>
      </section>

      {/* How we got here — the earlier paths, demoted to the journey that led to the hunt above. */}
      <section className="flex flex-col gap-4 border-t border-cosmos-border pt-8">
        <div>
          <p className="mb-1 font-mono text-xs tracking-widest text-cosmos-muted">
            다른 방법으로 찾기
          </p>
          <p className="max-w-2xl text-sm text-cosmos-muted">
            처음에는 <strong className="text-cosmos-text">여러 번 반복되는</strong> 신호를 찾으면서 검사
            방법을 만들었습니다. 이런 신호는 자동 탐색이 이미 잘 찾기 때문에, 그다음에는 위처럼{' '}
            <strong className="text-cosmos-text">한 번뿐인</strong> 통과를 찾기 시작했습니다.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {PRIOR_STEPS.map((step) => (
            <Link
              key={step.to}
              to={step.to}
              className="group flex flex-col gap-2 rounded-lg border border-cosmos-border bg-cosmos-surface p-4 transition-colors hover:border-cosmos-nebula hover:bg-cosmos-elevated"
            >
              <div className="flex items-center gap-2">
                <span className="text-xl" aria-hidden>{step.emoji}</span>
                <p className="text-sm font-semibold text-cosmos-text">{step.title}</p>
              </div>
              <p className="text-xs text-cosmos-subtle">{step.body}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
