import { describe, it, expect } from 'vitest'
import data from '../../data/debris.json'
import { EARTH_KM } from './disposal'
import { orbitPosition } from './orbit'
import { advance, earthAngle, initialSpeed, isBehindEarth, pickNearest, SPEEDS, toScene } from './scene'

const DEG = 180 / Math.PI

describe('toScene', () => {
  it('puts the north pole up and one Earth radius at 1', () => {
    expect(toScene([0, 0, EARTH_KM])[1]).toBe(1)
    expect(Math.hypot(...toScene([EARTH_KM + 1000, 0, 0]))).toBeCloseTo(1 + 1000 / EARTH_KM, 12)
  })

  it('does not mirror the sky: x cross y still points to z', () => {
    const [x, y, z] = [toScene([1, 0, 0]), toScene([0, 1, 0]), toScene([0, 0, 1])]
    const cross = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]
    cross.forEach((c, i) => expect(c * EARTH_KM).toBeCloseTo(z[i], 12))
  })

  it('draws every object in the snapshot outside the Earth, at its own height', () => {
    for (const d of data.items) {
      const height = (Math.hypot(...toScene(orbitPosition(d, 0))) - 1) * EARTH_KM
      expect(height).toBeGreaterThan(d.perigeeKm - 1)
      expect(height).toBeLessThan(d.apogeeKm + 1)
    }
  })
})

describe('earthAngle', () => {
  it('matches a published sidereal time (Vallado, 1992-08-20 12:14 UT1)', () => {
    expect(earthAngle(Date.UTC(1992, 7, 20, 12, 14)) * DEG).toBeCloseTo(152.5788, 2)
  })

  it('turns once in a sidereal day, about four minutes short of 24 hours', () => {
    const t = Date.UTC(2026, 11, 13)
    expect(earthAngle(t, 86_164.0905)).toBeCloseTo(earthAngle(t), 5)
    expect((earthAngle(t, 3600) - earthAngle(t)) * DEG).toBeCloseTo(15.04, 2)
  })
})

describe('advance', () => {
  it('stands still when paused and never leaps after a long gap', () => {
    expect(SPEEDS[0]).toBe(0)
    expect(advance(500, 0.016, 0)).toBe(500)
    expect(advance(0, 0.05, 60)).toBeCloseTo(3)
    expect(advance(0, 3600, 60)).toBeCloseTo(6)
  })
})

describe('initialSpeed', () => {
  it('starts paused for anyone who asked for less motion', () => {
    expect(initialSpeed(true)).toBe(0)
    expect(initialSpeed(false)).toBeGreaterThan(0)
  })
})

describe('isBehindEarth', () => {
  const camera: [number, number, number] = [0, 0, 4]
  it('hides the far side, not the near side or what shows past the edge', () => {
    expect(isBehindEarth(camera, [0, 0, -1.2])).toBe(true)
    expect(isBehindEarth(camera, [0, 0, 1.2])).toBe(false)
    expect(isBehindEarth(camera, [1.2, 0, 0])).toBe(false)
    expect(isBehindEarth(camera, [1.25, 0, -0.1])).toBe(false)
  })
})

describe('pickNearest', () => {
  const points = [
    { id: 1, x: 10, y: 10 },
    { id: 2, x: 16, y: 10 },
  ]
  it('takes the nearer dot, and nothing when none is in reach', () => {
    expect(pickNearest(points, 12, 10, 12)).toBe(1)
    expect(pickNearest(points, 14, 10, 12)).toBe(2)
    expect(pickNearest(points, 100, 100, 12)).toBeNull()
    expect(pickNearest([], 0, 0, 12)).toBeNull()
  })
})
