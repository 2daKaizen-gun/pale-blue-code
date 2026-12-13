/**
 * Where an old rocket body should go: down, far, or left alone (/debris, sub-13-2).
 *
 * Published disposal criteria applied to real objects, as an educational approximation: circular
 * orbits and a weak engine that moves the object slowly. It leaves out reaching the object, its
 * tumbling and the collision risk on the way.
 */

/** Earth's gravitational parameter (km^3/s^2). */
export const MU = 398600.4418
export const EARTH_KM = 6378.137

/** Passing below this, air drag does the rest. Also the target when sending something down. */
export const LOW_KM = 550
/** Target when sending something far: just above the protected region, which ends at 2,000 km. */
export const FAR_KM = 2050
/**
 * Where the answer depends on the criterion. Below it, both this approximation and NASA's guidance
 * say "down"; above it, both say "far". This approximation switches near 1,245 km (`far` gets
 * cheaper than `down`), NASA's guidance near 1,400 km.
 */
export const BORDER_KM: readonly [number, number] = [1245, 1400]

export type Direction = 'leave' | 'down' | 'far'

export interface Disposal {
  direction: Direction
  altitudeKm: number
  /** Speed change to lower it to LOW_KM with a weak engine (m/s). */
  downMs: number
  /** Speed change to raise it to FAR_KM with a weak engine (m/s). */
  farMs: number
  /** The published criteria disagree about this one. */
  borderline: boolean
}

/** Speed of a circular orbit (m/s). */
export function circularSpeed(altitudeKm: number): number {
  return Math.sqrt(MU / (EARTH_KM + altitudeKm)) * 1000
}

export function chooseDisposal(perigeeKm: number, apogeeKm: number): Disposal {
  const altitudeKm = (perigeeKm + apogeeKm) / 2
  // Spiralling slowly between circular orbits costs the difference of their speeds.
  const downMs = Math.max(0, circularSpeed(LOW_KM) - circularSpeed(altitudeKm))
  const farMs = Math.max(0, circularSpeed(altitudeKm) - circularSpeed(FAR_KM))
  const direction: Direction = perigeeKm < LOW_KM ? 'leave' : downMs <= farMs ? 'down' : 'far'
  const borderline =
    direction !== 'leave' && altitudeKm >= BORDER_KM[0] && altitudeKm <= BORDER_KM[1]
  return { direction, altitudeKm, downMs, farMs, borderline }
}

export type RocketKind = 'SL-8' | 'SL-14'

/** Empty mass (kg), or null where we could not confirm one: then no fuel figure is shown. */
export const ROCKET_KG: Record<RocketKind, number | null> = { 'SL-8': 1434, 'SL-14': null }

export interface PushAssumption {
  cleanerKg: number
  /** Share of the engine's exhaust that hits the object. */
  hitRatio: number
  exhaustMs: number
}

export const PUSH: PushAssumption = { cleanerKg: 800, hitRatio: 0.47, exhaustMs: 2500 * 9.80665 }

/**
 * Fuel (kg) to push an object with exhaust alone, without touching it. The cleaner must fire
 * equally hard the other way to stay beside it, hence the factor of 2.
 */
export function pushFuelKg(
  debrisKg: number,
  deltaVMs: number,
  p: PushAssumption = PUSH,
): number {
  return ((2 * debrisKg) / p.hitRatio + p.cleanerKg) * (deltaVMs / p.exhaustMs)
}
