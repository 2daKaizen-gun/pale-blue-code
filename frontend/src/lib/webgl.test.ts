import { describe, it, expect, vi } from 'vitest'
import { webglAvailable } from './webgl'

const canvas = (getContext: () => unknown) => () => ({ getContext }) as unknown as HTMLCanvasElement

describe('webglAvailable', () => {
  it('says yes and gives the test context back', () => {
    const loseContext = vi.fn()
    expect(webglAvailable(canvas(() => ({ getExtension: () => ({ loseContext }) })))).toBe(true)
    expect(loseContext).toHaveBeenCalledOnce()
  })

  it('says yes when the context cannot be given back', () => {
    expect(webglAvailable(canvas(() => ({ getExtension: () => null })))).toBe(true)
  })

  it('says no without WebGL 2, or when asking throws', () => {
    expect(webglAvailable(canvas(() => null))).toBe(false)
    expect(
      webglAvailable(
        canvas(() => {
          throw new Error('blocked')
        }),
      ),
    ).toBe(false)
  })
})
