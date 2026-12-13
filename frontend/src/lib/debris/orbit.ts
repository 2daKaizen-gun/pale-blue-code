import { EARTH_KM, MU } from './disposal'

/**
 * Orbital elements -> positions in km, for drawing (/debris, sub-13-2).
 *
 * Axes are Earth-centred and do not turn with the Earth: x towards the vernal equinox, z towards
 * the north pole. Only the two-body problem is solved: no drag, no flattening of the Earth. Good
 * enough to show an orbit's shape, height and tilt, not to say where an object is right now.
 */

export interface OrbitElements {
  perigeeKm: number
  apogeeKm: number
  ecc: number
  incDeg: number
  raanDeg: number
  argpDeg: number
  /** At the snapshot's epoch. */
  meanAnomalyDeg: number
}

export type Vec3 = [x: number, y: number, z: number]

const RAD = Math.PI / 180
const TWO_PI = 2 * Math.PI

function semiMajorAxisKm(el: OrbitElements): number {
  return EARTH_KM + (el.perigeeKm + el.apogeeKm) / 2
}

/** Time for one revolution (s), by Kepler's third law. */
export function orbitalPeriodSec(el: OrbitElements): number {
  return TWO_PI * Math.sqrt(semiMajorAxisKm(el) ** 3 / MU)
}

/**
 * Solve Kepler's equation M = E - e sin E for E (radians), by Newton's method.
 *
 * Mean anomaly M grows steadily with time; the object does not move steadily, it hurries through
 * perigee. E is what turns one into the other.
 */
export function eccentricAnomaly(meanAnomaly: number, ecc: number): number {
  const m = meanAnomaly % TWO_PI
  let e = m
  for (let i = 0; i < 10; i++) {
    const step = (e - ecc * Math.sin(e) - m) / (1 - ecc * Math.cos(e))
    e -= step
    if (Math.abs(step) < 1e-10) break
  }
  return e
}

/** The point of the orbit at eccentric anomaly E: placed in its plane, then tilted into space. */
function pointAt(el: OrbitElements, e: number): Vec3 {
  const a = semiMajorAxisKm(el)
  const px = a * (Math.cos(e) - el.ecc) // towards perigee
  const py = a * Math.sqrt(1 - el.ecc ** 2) * Math.sin(e)

  const [cw, sw] = [Math.cos(el.argpDeg * RAD), Math.sin(el.argpDeg * RAD)]
  const [ci, si] = [Math.cos(el.incDeg * RAD), Math.sin(el.incDeg * RAD)]
  const [co, so] = [Math.cos(el.raanDeg * RAD), Math.sin(el.raanDeg * RAD)]

  const u = px * cw - py * sw // towards the ascending node
  const v = px * sw + py * cw
  return [u * co - v * ci * so, u * so + v * ci * co, v * si]
}

/** Position (km) this many seconds after the snapshot's epoch. */
export function orbitPosition(el: OrbitElements, secondsAfterEpoch: number): Vec3 {
  const m = el.meanAnomalyDeg * RAD + (TWO_PI * secondsAfterEpoch) / orbitalPeriodSec(el)
  return pointAt(el, eccentricAnomaly(m, el.ecc))
}

/** The whole orbit as a closed line of `segments + 1` points (the last repeats the first). */
export function orbitPath(el: OrbitElements, segments = 128): Vec3[] {
  return Array.from({ length: segments + 1 }, (_, i) =>
    pointAt(el, ((i % segments) / segments) * TWO_PI),
  )
}
