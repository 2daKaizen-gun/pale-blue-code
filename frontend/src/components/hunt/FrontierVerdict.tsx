import type { VettingReport } from '../../lib/api/hunt'
import VettingReportCard from './VettingReport'

interface Props {
  report: VettingReport
}

/**
 * Frames a vetting result in the frontier context (Phase 9-B), then renders the
 * unchanged 9-A report card beneath it. This page hunts only unrecorded stars, so
 * a `strong` verdict here is strong + unrecorded — the one place "후보(candidate)"
 * language is earned (honesty nail #3). `unlikely` is empty hands presented as a
 * result, never an error. No new vetting logic — pure framing over vetting.vet.
 */
const FRAME: Record<
  VettingReport['trust'],
  { ring: string; badge: string; kicker: string; body: string }
> = {
  strong: {
    ring: 'border-emerald-500/50 bg-emerald-500/10',
    badge: 'border-emerald-400/50 bg-emerald-500/10 text-emerald-300',
    kicker: '신뢰할 만한 후보 (확정 아님)',
    body: '카탈로그에 없는 별에서 네 검사를 모두 통과한 신호입니다. 확정된 행성이 아니라 후보입니다. 여러 번 반복되는 신호는 자동 탐색이 이미 잘 찾기 때문에, 새로운 발견이라고 보기는 어렵습니다. 큰 별이라면 가짜 신호일 수도 있습니다. 확정하려면 지상 후속 관측(ExoFOP/TFOP)이 필요합니다. 후보로 본 근거는 아래에 있습니다.',
  },
  weak: {
    ring: 'border-amber-500/50 bg-amber-500/10',
    badge: 'border-amber-400/50 bg-amber-500/10 text-amber-300',
    kicker: '애매함, 추가 검토 필요',
    body: '신호는 있지만 일부 검사의 결과가 애매합니다. 아직 후보라고 부르기에는 이르고, 더 검토해야 합니다.',
  },
  unlikely: {
    ring: 'border-cosmos-border bg-cosmos-bg',
    badge: 'border-cosmos-subtle bg-cosmos-bg text-cosmos-muted',
    kicker: '후보 아님',
    body: '이 신호는 행성이 아니라 잡음이나 쌍성일 가능성이 높습니다. 대부분의 별에서 이런 결과가 나옵니다.',
  },
  // Nail 5 — the signal never cleared the detection precondition, so no gate ran.
  // A different empty hand from `unlikely`: not "vetted and it's a binary" but
  // "there was nothing real to vet". The card below spells out the significance.
  insignificant: {
    ring: 'border-cosmos-border bg-cosmos-bg',
    badge: 'border-cosmos-subtle bg-cosmos-bg text-cosmos-muted',
    kicker: '검출 아님',
    body: '주기 신호 탐색기(BLS)가 신호 하나를 골랐지만 잡음과 구별되지 않아서, 네 검사는 하지 않았습니다. 대부분의 별에서 이런 결과가 나옵니다.',
  },
}

export default function FrontierVerdict({ report }: Props) {
  const frame = FRAME[report.trust]
  // Nail 4 — a strong verdict earned on too few transits (short TESS baseline) is
  // real but thin. Soften the framing to "잠정" so the headline never over-claims;
  // the report card below spells out how much we actually saw.
  const provisional = report.trust === 'strong' && report.provisional

  return (
    <div className="flex flex-col gap-4">
      <div className={`rounded-lg border p-5 ${frame.ring}`}>
        <span
          className={`inline-block rounded border px-2 py-0.5 font-mono text-xs tracking-widest ${frame.badge}`}
        >
          {provisional ? '잠정 후보 (관측 기간이 짧음)' : frame.kicker}
        </span>
        <p className="mt-3 text-sm text-cosmos-text">
          {provisional
            ? '카탈로그에 없는 별에서 네 검사를 모두 통과한 신호입니다. 다만 관측 기간이 짧아 통과를 몇 번밖에 보지 못해서 잠정 후보로 둡니다. 여러 번 반복되는 신호라 자동 탐색도 찾을 수 있고, 확정하려면 지상 후속 관측(ExoFOP/TFOP)이 필요합니다. 근거는 아래 검사 결과와 "관측한 양"에 있습니다.'
            : frame.body}
        </p>
      </div>

      <VettingReportCard report={report} />
    </div>
  )
}
