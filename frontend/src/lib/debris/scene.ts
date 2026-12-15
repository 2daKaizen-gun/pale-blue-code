import { EARTH_KM } from './disposal'
import type { Vec3 } from './orbit'

/**
 * From orbits in km to a picture on screen (/debris 3D view, sub-13-4). Pure, so it is tested
 * without a browser.
 *
 * One scene unit is one Earth radius, so heights keep their true proportion to the Earth. The
 * scene's y axis is the north pole: three.js draws y upwards, orbit.ts puts the pole on z.
 */

const RAD = Math.PI / 180
const DAY_MS = 86_400_000
const J2000_MS = Date.UTC(2000, 0, 1, 12)

/** Orbit axes (km, z north) to scene axes (Earth radii, y north). A rotation, so nothing mirrors. */
export function toScene([x, y, z]: Vec3): Vec3 {
  return [x / EARTH_KM, z / EARTH_KM, -y / EARTH_KM]
}

/**
 * How far the Earth has turned (radians, 0 to 2 pi): the angle from the vernal equinox to Greenwich
 * (mean sidereal time). It puts the right part of the map under each orbit.
 */
export function earthAngle(epochMs: number, secondsAfterEpoch = 0): number {
  const days = (epochMs - J2000_MS) / DAY_MS + secondsAfterEpoch / 86_400
  const deg = (280.46061837 + 360.98564736629 * days) % 360
  return (deg < 0 ? deg + 360 : deg) * RAD
}

/** Seconds of orbit shown per second of watching. One turn takes about 105 minutes. */
export const SPEEDS = [0, 60, 300, 1200] as const
export type Speed = (typeof SPEEDS)[number]

/** Someone who asked their device for less motion starts with the picture standing still. */
export function initialSpeed(reducedMotion: boolean): Speed {
  return reducedMotion ? 0 : 60
}

/** Longest step one frame may take (s of watching), so a tab left in the background does not jump. */
const MAX_FRAME_SEC = 0.1

export function advance(seconds: number, frameSec: number, speed: Speed): number {
  return seconds + Math.min(frameSec, MAX_FRAME_SEC) * speed
}

/** At the top speed the view would go round the Earth every five seconds: too fast to watch. */
export function canFollow(speed: Speed): boolean {
  return speed <= 300
}

/** The camera stays this far from the poles (radians), where "up" would spin around. */
const MAX_CAMERA_LAT = 45 * RAD
/** How fast the camera closes in on the object: higher is quicker (per second of watching). */
const FOLLOW_RATE = 2.5

/**
 * Where the camera goes next to keep an object in sight: same distance from the Earth, turned
 * towards the side the object is on.
 *
 * These orbits pass close to the poles, where the longitude jumps to the other side in moments. The
 * object stays in view from 45 degrees of latitude all the while, so the camera turns less the
 * nearer the object is to the pole, and makes up for it on the way down instead of whipping round.
 *
 * `frameSec` of Infinity goes straight there, for anyone who asked for less motion.
 */
export function followCamera(camera: Vec3, target: Vec3, frameSec: number): Vec3 {
  const distance = Math.hypot(...camera)
  const lat = Math.asin(camera[1] / distance)
  const lon = Math.atan2(camera[0], camera[2])
  const targetLat = Math.asin(target[1] / Math.hypot(...target))
  const wantedLat = Math.min(MAX_CAMERA_LAT, Math.max(-MAX_CAMERA_LAT, targetLat))
  const turn = Math.atan2(target[0], target[2]) - lon
  const shortest = Math.atan2(Math.sin(turn), Math.cos(turn))

  const jump = frameSec === Infinity
  const t = Math.min(frameSec, MAX_FRAME_SEC)
  const ease = (rate: number) => (jump ? 1 : 1 - Math.exp(-rate * t))
  const nextLat = lat + (wantedLat - lat) * ease(FOLLOW_RATE)
  const nextLon = lon + shortest * ease(FOLLOW_RATE * Math.cos(targetLat) ** 2)
  return [
    distance * Math.cos(nextLat) * Math.sin(nextLon),
    distance * Math.sin(nextLat),
    distance * Math.cos(nextLat) * Math.cos(nextLon),
  ]
}

/** True when the Earth (radius 1, at the origin) stands between the camera and the point. */
export function isBehindEarth(camera: Vec3, point: Vec3): boolean {
  const d = [point[0] - camera[0], point[1] - camera[1], point[2] - camera[2]]
  const dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  // Nearest approach of the line of sight to the Earth's centre, kept between camera and point.
  const t = Math.min(1, Math.max(0, -dot(camera, d) / dot(d, d)))
  const near = [camera[0] + t * d[0], camera[1] + t * d[1], camera[2] + t * d[2]]
  return dot(near, near) < 1
}

export interface ScreenPoint {
  id: number
  x: number
  y: number
}

/**
 * The object whose dot is nearest to the pointer, if any is within `reachPx`. Measured on screen,
 * so a dot a few pixels wide can still be picked, and between two dots the nearer one wins.
 */
export function pickNearest(
  points: readonly ScreenPoint[],
  x: number,
  y: number,
  reachPx: number,
): number | null {
  let best: number | null = null
  let bestDistance = reachPx
  for (const p of points) {
    const distance = Math.hypot(p.x - x, p.y - y)
    if (distance <= bestDistance) {
      best = p.id
      bestDistance = distance
    }
  }
  return best
}
