import { describe, it, expect } from 'vitest'
import data from '../../data/debris.json'
import { circularSpeed, EARTH_KM } from './disposal'
import {
  eccentricAnomaly,
  orbitalPeriodSec,
  orbitPath,
  orbitPosition,
  type OrbitElements,
  type Vec3,
} from './orbit'

const el = (over: Partial<OrbitElements> = {}): OrbitElements => ({
  perigeeKm: 1000,
  apogeeKm: 1000,
  ecc: 0,
  incDeg: 0,
  raanDeg: 0,
  argpDeg: 0,
  meanAnomalyDeg: 0,
  ...over,
})

const radius = (p: Vec3) => Math.hypot(...p)
const distance = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

// 400 x 1,700 km: about the most elongated orbit in the snapshot.
const a = EARTH_KM + 1050
const oval = el({ perigeeKm: 400, apogeeKm: 1700, ecc: 650 / a })

describe("Kepler's equation", () => {
  it('its answer satisfies the equation, at every phase and beyond one turn', () => {
    for (const ecc of [0, 0.01, 0.087, 0.5]) {
      for (let m = 0; m < 20; m += 0.37) {
        const e = eccentricAnomaly(m, ecc)
        expect(e - ecc * Math.sin(e)).toBeCloseTo(m % (2 * Math.PI), 9)
      }
    }
  })
})

describe('orbitPosition', () => {
  it('starts at perigee and is at apogee half a turn later', () => {
    const half = orbitalPeriodSec(oval) / 2
    expect(radius(orbitPosition(oval, 0))).toBeCloseTo(EARTH_KM + 400, 3)
    expect(radius(orbitPosition(oval, half))).toBeCloseTo(EARTH_KM + 1700, 3)
  })

  it('moves faster at perigee than at apogee, by the ratio of the distances', () => {
    const half = orbitalPeriodSec(oval) / 2
    const atPerigee = distance(orbitPosition(oval, 0), orbitPosition(oval, 1))
    const atApogee = distance(orbitPosition(oval, half), orbitPosition(oval, half + 1))
    expect(atPerigee / atApogee).toBeCloseTo((EARTH_KM + 1700) / (EARTH_KM + 400), 4)
  })

  it('a circular orbit moves at the speed the disposal rule uses', () => {
    const km = distance(orbitPosition(el(), 0), orbitPosition(el(), 1))
    expect(km * 1000).toBeCloseTo(circularSpeed(1000), 1)
  })

  it('travels east, crosses the equator at the node, and climbs to the inclination', () => {
    const tilted = el({ incDeg: 74, raanDeg: 90 })
    const r = EARTH_KM + 1000
    const quarter = orbitalPeriodSec(tilted) / 4
    const [x, y, z] = orbitPosition(tilted, 0)
    expect([x / r, y / r, z / r].map((v) => Math.round(v * 1e6) / 1e6 + 0)).toEqual([0, 1, 0])
    expect(orbitPosition(tilted, quarter)[2] / r).toBeCloseTo(Math.sin((74 * Math.PI) / 180), 6)
    expect(orbitPosition(el(), 60)[1]).toBeGreaterThan(0)
  })

  it('the argument of perigee turns the low point away from the node', () => {
    const p = orbitPosition({ ...oval, incDeg: 90, argpDeg: 90 }, 0)
    expect(p[2]).toBeCloseTo(EARTH_KM + 400, 3) // perigee over the north pole
  })
})

describe('orbitPath', () => {
  it('is closed, and the object stays on it', () => {
    const path = orbitPath(oval, 256)
    expect(path).toHaveLength(257)
    expect(path[256]).toEqual(path[0])
    const p = orbitPosition(oval, 1234)
    expect(Math.min(...path.map((q) => distance(p, q)))).toBeLessThan(100) // within half a segment
  })
})

describe('every object in the snapshot', () => {
  it('stays between its own perigee and apogee, and within its inclination', () => {
    for (const d of data.items) {
      const maxZ = Math.sin((d.incDeg * Math.PI) / 180)
      for (const t of [0, 1500, 3000, 86400]) {
        const p = orbitPosition(d, t)
        const r = radius(p)
        // 1 km of slack: the file rounds altitudes to 1 km and eccentricity to 5 decimals.
        expect(r).toBeGreaterThan(EARTH_KM + d.perigeeKm - 1)
        expect(r).toBeLessThan(EARTH_KM + d.apogeeKm + 1)
        expect(Math.abs(p[2]) / r).toBeLessThanOrEqual(maxZ + 1e-9)
      }
    }
  })
})
