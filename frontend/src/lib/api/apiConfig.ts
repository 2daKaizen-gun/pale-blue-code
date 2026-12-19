// The backend origin, resolved from build-time env — kept as a *pure* function so
// the one rule that actually matters can be tested in node: a production build must
// never silently fall back to the local dev server. That exact misconfiguration
// (VITE_API_BASE_URL unset on Vercel → the deployed site calling localhost:8000)
// left every backend feature dead in production, quietly, for the whole project's
// life. The fix is not just "set the var" — it is to make the mistake *loud*.

export interface ApiConfig {
  /** Origin every api/* module builds its request URLs from. */
  baseUrl: string
  /** True when the resolved base cannot work for how this build is served. */
  misconfigured: boolean
  /** Human-readable why, for the console + the on-screen banner. null when fine. */
  reason: string | null
}

/** The dev-server fallback. Correct locally, fatal in a hosted build. */
export const LOCAL_DEFAULT = 'http://localhost:8000'

const LOCALHOST = /(^|\/\/)(localhost|127\.0\.0\.1|0\.0\.0\.0)(:|\/|$)/

/**
 * Resolve the API base from the raw env value and whether this is a production
 * build. `prod` mirrors Vite's `import.meta.env.PROD` (true for `vite build`,
 * false for `vite dev` / tests). Passing env in (rather than reading import.meta
 * here) keeps this testable in the node vitest environment.
 */
export function resolveApiConfig(env: { raw: string | undefined; prod: boolean }): ApiConfig {
  const raw = env.raw?.trim()

  if (!raw) {
    // No override. Fine in dev (real local backend); fatal in a hosted build.
    return {
      baseUrl: LOCAL_DEFAULT,
      misconfigured: env.prod,
      reason: env.prod
        ? 'VITE_API_BASE_URL이 비어 있어서 배포된 사이트가 로컬 개발 서버(localhost:8000)를 부르고 있습니다. 그래서 백엔드 기능이 모두 꺼져 있습니다. 배포한 백엔드 주소를 넣고 다시 배포해 주세요.'
        : null,
    }
  }

  if (env.prod && LOCALHOST.test(raw)) {
    return {
      baseUrl: raw,
      misconfigured: true,
      reason: `VITE_API_BASE_URL이 로컬 주소(${raw})를 가리키고 있습니다. 배포된 사이트에서는 localhost의 백엔드에 닿을 수 없습니다. 공개 백엔드 주소를 넣고 다시 배포해 주세요.`,
    }
  }

  return { baseUrl: raw, misconfigured: false, reason: null }
}
