import { describe, it, expect } from 'vitest'
import data from '../../data/debris.json'
import { EARTH_KM } from './disposal'
import { orbitPosition, type Vec3 } from './orbit'
import {
  advance,
  canFollow,
  earthAngle,
  followCamera,
  initialSpeed,
  isBehindEarth,
  pickNearest,
  SPEEDS,
  toScene,
} from './scene'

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

describe('followCamera', () => {
  const start: Vec3 = [2.6, 1.6, 2.6]
  const angle = (a: Vec3, b: Vec3) =>
    Math.acos(Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b))))

  it('brings an object out from behind the Earth, at the same distance', () => {
    const behind: Vec3 = [-0.8, -0.4, -0.8]
    expect(isBehindEarth(start, behind)).toBe(true)
    let camera = start
    for (let t = 0; t < 3; t += 1 / 60) camera = followCamera(camera, behind, 1 / 60)
    expect(isBehindEarth(camera, behind)).toBe(false)
    expect(Math.hypot(...camera)).toBeCloseTo(Math.hypot(...start), 9)
  })

  it('goes straight there for anyone who asked for less motion', () => {
    expect(angle(followCamera(start, [-0.8, -0.4, -0.8], Infinity), [-0.8, -0.4, -0.8])).toBeCloseTo(0, 6)
  })

  it('keeps real objects in sight over the poles, without whipping round', () => {
    // Tallied, then checked once: an expect per frame took most of the 5 s limit on a busy machine.
    let frames = 0
    let hidden = 0
    let fastest = 0 // degrees per second
    for (const speed of SPEEDS.filter((s) => s > 0 && canFollow(s))) {
      for (const d of data.items.filter((_, i) => i % 20 === 0)) {
        let camera = start
        for (let t = 0; t < 45; t += 1 / 30) {
          const p = toScene(orbitPosition(d, t * speed))
          const next = followCamera(camera, p, 1 / 30)
          if (t > 3) {
            frames++
            if (isBehindEarth(next, p)) hidden++
            fastest = Math.max(fastest, angle(camera, next) * DEG * 30) // a NaN stays NaN and fails
          }
          camera = next
        }
      }
    }
    expect(frames).toBeGreaterThan(1000)
    expect(hidden).toBe(0)
    expect(fastest).toBeLessThan(75)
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
