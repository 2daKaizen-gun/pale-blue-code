import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { API_MISCONFIGURED, API_MISCONFIG_REASON } from '../../lib/api/base'
import { checkHealth, type HealthState } from '../../lib/api/health'
import { backendBanner, type BannerContent } from './backendStatus'

const TONE_CLASS: Record<BannerContent['tone'], string> = {
  error: 'border-red-500/40 bg-red-950/40 text-red-100',
  warn: 'border-amber-500/40 bg-amber-950/40 text-amber-100',
  info: 'border-cosmos-border bg-cosmos-surface text-cosmos-text',
}

const TONE_ICON: Record<BannerContent['tone'], string> = { error: '⚠️', warn: '⚡', info: '🌙' }

/**
 * A thin shell over backendStatus.ts (pure, tested). On mount it probes the
 * backend once; combined with the build-time misconfiguration flag, it surfaces a
 * dismissible banner when the site's backend is unusable — so a broken deploy is
 * visible instead of a page of silent empty states, and a backend that is simply
 * switched off reads as a notice. Renders nothing when healthy.
 */
export default function BackendStatusBanner() {
  const [health, setHealth] = useState<HealthState | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    // A clean build with a misconfigured origin is a certainty — skip the probe
    // (it would just fail as "unreachable" and the misconfig message is better).
    if (API_MISCONFIGURED) return
    const ctrl = new AbortController()
    checkHealth(ctrl.signal).then((r) => setHealth(r.state))
    return () => ctrl.abort()
  }, [])

  const banner = backendBanner({
    hosted: import.meta.env.PROD,
    path: pathname,
    misconfigured: API_MISCONFIGURED,
    reason: API_MISCONFIG_REASON,
    health,
  })

  if (!banner || dismissed) return null

  return (
    <div
      // 'alert' interrupts a screen reader; a planned state should not.
      role={banner.tone === 'info' ? 'status' : 'alert'}
      // pl-16 below md: clears the fixed menu button, which used to cover the text.
      className={`flex items-start gap-3 border-b py-2.5 pl-16 pr-4 text-sm md:pl-4 ${TONE_CLASS[banner.tone]}`}
    >
      <span aria-hidden className="mt-0.5">
        {TONE_ICON[banner.tone]}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{banner.title}</p>
        <p className="text-xs opacity-90">{banner.detail}</p>
        {banner.link && (
          <Link
            to={banner.link.to}
            className="mt-1 inline-block text-cosmos-nebula underline underline-offset-4 hover:text-cosmos-text"
          >
            {banner.link.label}
          </Link>
        )}
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="알림 닫기"
        className="shrink-0 rounded px-1.5 text-current opacity-70 hover:opacity-100"
      >
        ✕
      </button>
    </div>
  )
}
