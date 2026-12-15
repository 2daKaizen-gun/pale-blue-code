import type { HealthState } from '../../lib/api/health'

// Pure decision layer for the backend status banner. The component just probes and
// renders; *what* to say — and the priority when several things are wrong — lives
// here so it is testable in node. Priority matters: a build-time misconfiguration
// is the root cause and must win over the "unreachable" symptom it produces.

//
// On the hosted site the backend is switched off most of the time, on purpose (it costs
// money; docs/deploy.md). That is a notice, not a fault (13-1): calm tone, no instructions a
// visitor cannot follow, and a way to what does work.

export interface BannerContent {
  /** 'info' is a planned state; only 'error' and 'warn' mean something is wrong. */
  tone: 'error' | 'warn' | 'info'
  /** Short headline. */
  title: string
  /** One line of plain-language detail. */
  detail: string
  /** Where to go instead, when there is somewhere useful. */
  link?: { to: string; label: string }
}

export interface BannerInput {
  /** True for a production build (a visitor), false in local development (us). */
  hosted: boolean
  /** Current route: pages that never call the backend are not interrupted about it. */
  path: string
  /** From base.ts: the build shipped an unusable backend origin. */
  misconfigured: boolean
  /** The reason string that accompanies a misconfiguration, if any. */
  reason: string | null
  /** Latest liveness probe; null while the first probe is still in flight. */
  health: HealthState | null
}

const SERVER_FREE_PATHS = ['/solar', '/gravity', '/blackhole', '/hunt/results', '/debris']

/**
 * Decide the banner to show, or null for "everything's fine / still checking".
 * Order is deliberate: misconfiguration (root cause) > unreachable > error.
 * A misconfigured build shows on every page: it is a broken deploy, whoever is looking.
 */
export function backendBanner({
  hosted,
  path,
  misconfigured,
  reason,
  health,
}: BannerInput): BannerContent | null {
  if (misconfigured) {
    return {
      tone: 'error',
      title: '백엔드 설정 오류',
      detail:
        reason ??
        '이 빌드는 백엔드 주소가 잘못 설정되어 있어요. 배포 환경변수를 확인해 주세요.',
    }
  }

  if (SERVER_FREE_PATHS.includes(path)) return null

  if (health === 'unreachable' && hosted) {
    return {
      tone: 'info',
      title: '지금은 서버가 꺼져 있습니다',
      detail:
        '운영비 때문에 평소에는 꺼 둡니다. 외계행성, 광도곡선, 사냥 화면은 쉬고 있고, 태양계와 중력, 블랙홀, 지구 주변은 그대로 볼 수 있습니다.',
      link: { to: '/hunt/results', label: '별 조사 결과 보기' },
    }
  }

  if (health === 'unreachable') {
    return {
      tone: 'error',
      title: '백엔드에 연결할 수 없어요',
      detail:
        '백엔드 서버가 켜져 있는지 확인해 주세요. backend 폴더에서 python -m uvicorn main:app --port 8000',
    }
  }

  if (health === 'error') {
    return {
      tone: 'warn',
      title: '백엔드가 오류를 응답했어요',
      detail: '서버에는 닿았지만 정상 응답이 아닙니다. 일부 기능이 불안정할 수 있어요.',
    }
  }

  // 'ok' or still probing (null) → no banner.
  return null
}
