import type { CheckName, VettingCheck, VettingReport } from '../../lib/api/hunt'

interface Props {
  report: VettingReport
}

// Backend returns numbers + pass/fail; the plain-language explanation lives here
// (KOIMatchCard precedent). Honesty rule (PRD §7): never assert "confirmed planet".
const GATE_LABEL: Record<CheckName, string> = {
  odd_even: '홀·짝 깊이',
  secondary: '반대편의 어두워짐',
  shape: '어두워짐 모양',
  size: '크기와 신호',
}

const COPY: Record<CheckName, { pass: string; fail: string }> = {
  odd_even: {
    pass: '홀수번째와 짝수번째 어두워짐의 깊이가 비슷합니다. 매번 같은 천체가 지나갔다는 뜻으로, 행성일 때 나오는 결과입니다.',
    fail: '홀수번째와 짝수번째의 깊이가 다릅니다. 두 별이 번갈아 가리는 쌍성일 수 있습니다.',
  },
  secondary: {
    pass: '반대편에 있을 때는 어두워지지 않습니다. 지나간 천체가 스스로 빛나지 않는다는 뜻으로, 행성일 때 나오는 결과입니다.',
    fail: '반대편에 있을 때도 어두워집니다. 지나간 천체가 스스로 빛나는 별일 수 있습니다.',
  },
  shape: {
    pass: '어두워짐의 바닥이 평평합니다(U자). 천체가 별 앞을 완전히 가로질렀다는 뜻으로, 행성일 때 나오는 결과입니다.',
    fail: '바닥이 뾰족합니다(V자). 별의 가장자리만 가리는 쌍성일 수 있습니다.',
  },
  size: {
    pass: '신호가 선명하고 추정 크기가 행성 범위 안입니다.',
    fail: '추정 크기가 별만큼 크거나 신호가 약합니다. 행성으로 보기 어렵습니다.',
  },
}

// "insignificant" never reaches this map — it is handled by an early return before
// the gate list, since no gate ran (nail 5). The other three read here as before.
const TRUST: Record<
  Exclude<VettingReport['trust'], 'insignificant'>,
  { ring: string; badge: string; label: string; line: string }
> = {
  strong: {
    ring: 'border-emerald-500/50 bg-emerald-500/10',
    badge: 'border-emerald-400/50 bg-emerald-500/10 text-emerald-300',
    label: '신뢰할 만한 후보',
    line: '네 검사를 모두 통과했습니다. 행성 후보로 믿을 만합니다.',
  },
  weak: {
    ring: 'border-amber-500/50 bg-amber-500/10',
    badge: 'border-amber-400/50 bg-amber-500/10 text-amber-300',
    label: '검토 필요',
    line: '일부 검사의 결과가 애매합니다. 후보이지만 더 검토해야 합니다.',
  },
  unlikely: {
    ring: 'border-cosmos-border bg-cosmos-bg',
    badge: 'border-cosmos-subtle bg-cosmos-bg text-cosmos-muted',
    label: '행성 아닐 가능성 높음',
    line: '쌍성이거나 가짜 신호일 가능성이 높습니다. 후보로 보고하지 않는 것이 좋습니다.',
  },
}

function metricHint(check: VettingCheck): string | null {
  const m = check.metrics
  const f = (v: number | undefined, d = 4) => (v === undefined ? '—' : v.toFixed(d))
  switch (check.name) {
    case 'odd_even':
      return `홀수 통과 깊이 ${f(m.depth_odd)} · 짝수 통과 깊이 ${f(m.depth_even)} · 차이 잡음의 ${f(m.sigma, 1)}배`
    case 'secondary':
      return `2차 깊이 ${f(m.sec_depth)} · S/N ${f(m.sec_snr, 1)}`
    case 'shape':
      return `평평한 바닥 비율 ${f(m.flat_frac, 2)}`
    case 'size':
      return `신호 세기 S/N ${f(m.snr, 1)} · 상대 크기 Rp/Rs ${f(m.rp_rs, 3)}`
    default:
      return null
  }
}

// Nail 5 (Phase 11) — the window into the *precondition*, shown even when the signal
// cleared it. Before the four gates judged shape, we asked whether this was a real
// detection at all; this says how firmly it passed that bar. Not a black box (sub-9-2
// inheritance): the very number that let this signal onto the vetting table is put on
// the table. `significance == null` means a lone observed transit — no transit-to-
// transit consistency to measure, so the question was held (sub-11-2+ owns it).
function significanceNote(report: VettingReport): { label: string; body: string } {
  if (report.significance == null) {
    return {
      label: '잡음과 비교: 보류',
      body: '관측된 통과가 한 번뿐이라, 통과할 때마다 깊이가 같은지 비교할 수 없었습니다. 이 판단은 보류하고 네 검사를 진행했습니다. 한 번뿐인 통과는 단일 트랜짓 화면에서 따로 다룹니다.',
    }
  }
  return {
    label: '잡음과 비교: 통과',
    body: `통과할 때마다 비슷한 깊이로 어두워졌고, 신호 세기는 잡음의 ${report.significance.toFixed(1)}배입니다. 잡음과 구별되는 신호라서 아래 네 검사를 진행했습니다.`,
  }
}

// The de-aliasing teaching note: BLS often locks onto a ½×/2×/4× harmonic; the
// gates recover the true period first, so we show the correction as a "window".
function aliasNote(report: VettingReport): string | null {
  if (Math.abs(report.alias_factor - 1) < 1e-6) return null
  const f = report.alias_factor
  const rel = f > 1 ? `${Math.round(f)}배` : `1/${Math.round(1 / f)}배`
  return `주기 신호 탐색기(BLS)는 ${report.bls_period.toFixed(3)}일 주기를 찾았지만, 반복되는 모양을 확인해 보니 실제 주기는 그 ${rel}인 ${report.period.toFixed(3)}일이었습니다. 아래 검사는 이 주기로 했습니다.`
}

// Nail 4 — a wide sky is seen shallowly. TESS watches ~27 days per sector, so the
// gates (which rest on repeated transits) can be blunt. We say how much we saw and,
// when a `strong` was earned on too few transits, mark it provisional. The gate
// math and the verdict are untouched; this is only how much we trust them.
const ID_LABEL: Record<VettingReport['mission'], string> = { kepler: 'KIC', tess: 'TIC' }

function Footprint({ report }: Props) {
  const idLabel = ID_LABEL[report.mission] ?? 'KIC'
  const cells: { label: string; value: string }[] = [
    { label: '관측 기간', value: `${report.baseline_days.toFixed(1)}일` },
    // an actual count of transits with data, so no "~" hedge — a long baseline with
    // sparse coverage (TESS revisits) shows the few transits we really saw.
    { label: '실제 통과', value: `${report.transit_count}회` },
  ]
  if (report.sector_count != null) {
    cells.push({ label: 'TESS 구역', value: `${report.sector_count}개` })
  }
  return (
    <div className="mb-4 rounded border border-cosmos-subtle bg-cosmos-surface p-3">
      <p className="font-mono text-xs tracking-widest text-cosmos-muted">
        관측한 양 · {report.mission.toUpperCase()}
      </p>
      <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
        {cells.map((c) => (
          <div key={c.label} className="flex flex-col">
            <dt className="font-mono text-[10px] tracking-widest text-cosmos-subtle">{c.label}</dt>
            <dd className="font-mono text-sm text-cosmos-text">{c.value}</dd>
          </div>
        ))}
      </dl>
      {report.provisional && (
        <p className="mt-2 text-xs text-amber-300/90">
          관측 기간이 짧아 통과를 몇 번밖에 보지 못했습니다. 홀·짝 검사와 반대편 검사가 덜 정확할 수 있어서,
          강한 신호라도 <span className="font-semibold">잠정(provisional)</span>으로 표시합니다. 검사 결과는
          바뀌지 않습니다.
        </p>
      )}
      <p className="mt-1 font-mono text-[10px] text-cosmos-subtle">
        관측한 기간이 짧을수록 판정도 덜 확실합니다 · {idLabel} {report.kic_id}
      </p>
    </div>
  )
}

// Nail 5 — a signal that did not clear the significance precondition never reached the
// four gates, so there is no gate list to show. Report why it stopped instead: this is
// the window into the vetting for the case where vetting never began.
function InsignificantCard({ report }: Props) {
  const idLabel = ID_LABEL[report.mission] ?? 'KIC'
  const sig = report.significance
  return (
    <div className="rounded-lg border border-cosmos-border bg-cosmos-elevated p-5">
      <p className="mb-1 font-mono text-xs tracking-widest text-cosmos-muted">
        검사 결과 · {idLabel} {report.kic_id}
      </p>
      <p className="mb-1 text-lg font-semibold text-cosmos-text">
        잡음과 구별되는 신호가 아닙니다
      </p>
      <p className="mb-4 text-sm text-cosmos-muted">
        {report.period.toFixed(3)}일 주기 신호입니다. 네 검사를 하기 전에, 이 신호가 잡음과
        구별되는지 먼저 확인합니다.
      </p>

      <Footprint report={report} />

      <div className="rounded-lg border border-cosmos-border bg-cosmos-bg p-4">
        <span className="inline-block rounded border border-cosmos-subtle bg-cosmos-bg px-2 py-0.5 font-mono text-xs tracking-widest text-cosmos-muted">
          검출 아님
        </span>
        <p className="mt-2 text-sm text-cosmos-text">
          진짜 행성이라면 지나갈 때마다 비슷하게 어두워집니다. 이 신호는 매번 깊이가 달라서 잡음과
          구별되지 않았습니다
          {sig != null && ` (신호 세기는 잡음의 ${sig.toFixed(1)}배)`}. 그래서 네 검사는 하지 않았습니다.
        </p>
      </div>
    </div>
  )
}

export default function VettingReportCard({ report }: Props) {
  if (report.trust === 'insignificant') return <InsignificantCard report={report} />

  const trust = TRUST[report.trust]
  const alias = aliasNote(report)
  const sig = significanceNote(report)

  return (
    <div className="rounded-lg border border-cosmos-border bg-cosmos-elevated p-5">
      <p className="mb-1 font-mono text-xs tracking-widest text-cosmos-muted">
        검사 결과 · {ID_LABEL[report.mission] ?? 'KIC'} {report.kic_id}
      </p>
      <p className="mb-1 text-lg font-semibold text-cosmos-text">
        네 가지 검사 결과
      </p>
      <p className="mb-4 text-sm text-cosmos-muted">
        {report.period.toFixed(3)}일 주기 신호가 행성인지, 아니면 쌍성이나 잡음인지 하나씩 확인했습니다.
        {' '}
        {report.passed_count}/{report.total} 통과.
      </p>

      {alias && (
        <div className="mb-4 rounded border border-cosmos-subtle bg-cosmos-surface p-3">
          <p className="font-mono text-xs tracking-widest text-cosmos-nebula">주기 교정</p>
          <p className="mt-1 text-sm text-cosmos-text">{alias}</p>
        </div>
      )}

      {/* Nail 5 — the precondition that ran before the gates, shown so the verdict
          is not a black box: this is why the signal earned a place on the table. */}
      <div className="mb-4 rounded border border-cosmos-subtle bg-cosmos-surface p-3">
        <p className="font-mono text-xs tracking-widest text-cosmos-nebula">{sig.label}</p>
        <p className="mt-1 text-sm text-cosmos-text">{sig.body}</p>
      </div>

      <Footprint report={report} />

      <ul className="flex flex-col gap-3">
        {report.checks.map((check) => {
          const copy = COPY[check.name]
          const hint = metricHint(check)
          return (
            <li
              key={check.name}
              className="flex gap-3 rounded border border-cosmos-border bg-cosmos-bg p-3"
            >
              <span
                className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-sm ${
                  check.passed
                    ? 'border-emerald-400/50 bg-emerald-500/10 text-emerald-300'
                    : 'border-amber-400/50 bg-amber-500/10 text-amber-300'
                }`}
              >
                {check.passed ? '✓' : '✗'}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-cosmos-text">
                    {GATE_LABEL[check.name]}
                  </span>
                  {!check.passed && check.hard && (
                    <span className="rounded border border-amber-400/40 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] tracking-widest text-amber-300">
                      결정적
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-cosmos-muted">
                  {check.passed ? copy.pass : copy.fail}
                </p>
                {hint && <p className="mt-1 font-mono text-xs text-cosmos-subtle">{hint}</p>}
              </div>
            </li>
          )
        })}
      </ul>

      <div className={`mt-4 rounded-lg border p-4 ${trust.ring}`}>
        <span
          className={`inline-block rounded border px-2 py-0.5 font-mono text-xs tracking-widest ${trust.badge}`}
        >
          {report.provisional ? `잠정 · ${trust.label}` : trust.label}
        </span>
        <p className="mt-2 text-sm text-cosmos-text">
          {report.provisional
            ? '네 검사를 모두 통과했지만, 관측 기간이 짧아 통과를 몇 번밖에 보지 못했습니다. 그래서 잠정 후보입니다. 더 오래 관측하면 더 확실해집니다.'
            : trust.line}
        </p>
      </div>
    </div>
  )
}
