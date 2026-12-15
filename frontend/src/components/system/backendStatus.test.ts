import { describe, it, expect } from 'vitest'
import { backendBanner, type BannerInput } from './backendStatus'

/**
 * The banner exists so a broken deploy is *visible* instead of a page full of
 * silent empty states. Three things must hold: it stays quiet when things are fine
 * or still loading; when several things are wrong it names the root cause (a build
 * misconfiguration) rather than the symptom (unreachable); and a backend that is
 * switched off on purpose does not read as a breakdown.
 */

const banner = (over: Partial<BannerInput>) =>
  backendBanner({
    hosted: true,
    path: '/',
    misconfigured: false,
    reason: null,
    health: null,
    ...over,
  })

describe('backendBanner', () => {
  it('healthy backend → no banner', () => {
    expect(banner({ health: 'ok' })).toBeNull()
  })

  it('still probing (health null) → no banner yet', () => {
    expect(banner({ health: null })).toBeNull()
  })

  it('hosted and unreachable → a calm notice that points at what still works', () => {
    const b = banner({ health: 'unreachable' })
    expect(b?.tone).toBe('info')
    expect(b?.title).toMatch(/꺼져 있습니다/)
    expect(b?.link?.to).toBe('/hunt/results')
    // A visitor cannot check our server; never ask them to.
    expect(b?.detail).not.toMatch(/확인해 주세요/)
  })

  it('local and unreachable → an error that says how to start the server', () => {
    const b = banner({ hosted: false, health: 'unreachable' })
    expect(b?.tone).toBe('error')
    expect(b?.title).toMatch(/연결할 수 없/)
    expect(b?.detail).toMatch(/uvicorn/)
  })

  it('reachable but erroring → warn banner', () => {
    expect(banner({ health: 'error' })?.tone).toBe('warn')
  })

  it('pages that never call the backend are not interrupted about it', () => {
    for (const path of ['/solar', '/gravity', '/blackhole', '/hunt/results', '/debris']) {
      expect(banner({ path, health: 'unreachable' })).toBeNull()
    }
    expect(banner({ path: '/exoplanet', health: 'unreachable' })).not.toBeNull()
    expect(banner({ path: '/hunt', health: 'unreachable' })).not.toBeNull()
  })

  it('misconfiguration wins over the unreachable symptom, on every page', () => {
    for (const path of ['/', '/solar']) {
      const b = banner({
        path,
        misconfigured: true,
        reason: 'VITE_API_BASE_URL is not set',
        health: 'unreachable',
      })
      expect(b?.tone).toBe('error')
      expect(b?.title).toBe('백엔드 설정 오류')
      expect(b?.detail).toMatch(/VITE_API_BASE_URL/)
    }
  })

  it('misconfigured with no reason still yields a helpful default', () => {
    const b = banner({ misconfigured: true })
    expect(b?.tone).toBe('error')
    expect(b?.detail.length).toBeGreaterThan(0)
  })
})
