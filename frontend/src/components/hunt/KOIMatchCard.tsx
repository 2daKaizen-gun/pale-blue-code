import type { KOIMatch } from '../../lib/api/hunt'

interface Props {
  kicId: number
  period: number
  matches: KOIMatch[]
}

// BLS often locks onto an integer multiple/divisor of the true period. When the
// matched harmonic is not 1:1, explain why the catalog and BLS periods differ.
function harmonicNote(harmonic: number): string | null {
  if (Math.abs(harmonic - 1) < 1e-6) return null
  if (harmonic > 1) return `BLS 봉우리는 카탈로그 주기의 ${Math.round(harmonic)}배로 잡힌 가짜 주기입니다`
  return `BLS 봉우리는 카탈로그 주기의 1/${Math.round(1 / harmonic)}로 잡힌 가짜 주기입니다`
}

const DISPOSITION_STYLE: Record<string, { badge: string; label: string }> = {
  CANDIDATE: {
    badge: 'border-amber-500/50 bg-amber-500/10 text-amber-300',
    label: 'UNCONFIRMED CANDIDATE',
  },
  CONFIRMED: {
    badge: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300',
    label: 'CONFIRMED PLANET',
  },
  'FALSE POSITIVE': {
    badge: 'border-cosmos-border bg-cosmos-bg text-cosmos-muted',
    label: 'FALSE POSITIVE',
  },
}

export default function KOIMatchCard({ kicId, period, matches }: Props) {
  if (matches.length === 0) {
    return (
      <div className="rounded-lg border border-purple-500/50 bg-purple-500/10 p-5">
        <span className="inline-block rounded border border-purple-400/50 bg-purple-500/10 px-2 py-0.5 font-mono text-xs tracking-widest text-purple-300">
          카탈로그에 없음
        </span>
        <p className="mt-3 text-lg font-semibold text-cosmos-text">
          이 신호는 KOI 카탈로그에 없습니다
        </p>
        <p className="mt-1 text-sm text-cosmos-muted">
          {period.toFixed(3)}일 주기 신호가 NASA KOI 카탈로그에 없습니다. 아직 기록되지 않은 후보일 수
          있지만, 행성인지 쌍성이나 잡음인지는 더 분석해야 알 수 있습니다.
        </p>
      </div>
    )
  }

  const hasConfirmed = matches.some((m) => m.disposition === 'CONFIRMED')
  const headline = hasConfirmed
    ? '이미 확인된 행성입니다. 여기서도 같은 신호를 찾았습니다'
    : '아직 확인되지 않은 행성 후보와 일치합니다'

  return (
    <div className="rounded-lg border border-cosmos-border bg-cosmos-elevated p-5">
      <p className="mb-1 font-mono text-xs tracking-widest text-cosmos-muted">
        KOI 카탈로그와 비교 · KIC {kicId}
      </p>
      <p className="mb-4 text-lg font-semibold text-cosmos-text">{headline}</p>
      <ul className="flex flex-col gap-3">
        {matches.map((m) => {
          const style = DISPOSITION_STYLE[m.disposition] ?? DISPOSITION_STYLE['FALSE POSITIVE']
          const note = harmonicNote(m.harmonic)
          return (
            <li
              key={m.kepoi_name}
              className="flex flex-wrap items-center justify-between gap-2 rounded border border-cosmos-border bg-cosmos-bg p-3"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`inline-block rounded border px-2 py-0.5 font-mono text-xs tracking-widest ${style.badge}`}
                >
                  {style.label}
                </span>
                <span className="font-mono text-sm text-cosmos-text">{m.kepoi_name}</span>
              </div>
              <div className="text-right">
                <span className="font-mono text-xs text-cosmos-muted">
                  카탈로그 주기 {m.koi_period.toFixed(3)}일 · BLS {period.toFixed(3)}일
                </span>
                {note && <p className="font-mono text-xs text-cosmos-solar">{note}</p>}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
