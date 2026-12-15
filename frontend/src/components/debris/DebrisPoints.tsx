import { useEffect, useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { orbitPosition } from '../../lib/debris/orbit'
import { toScene } from '../../lib/debris/scene'
import { DIRECTION_COLOR, type DebrisRow } from './debrisCopy'

/** Size of a dot on screen, whatever the zoom. Not to scale: a real one is a few metres long. */
const DOT_RADIUS_PX = 2.6

interface Props {
  rows: DebrisRow[]
  /** Most rows there can ever be, so that a filter never needs a new mesh. */
  capacity: number
  /** Seconds since the snapshot's epoch. */
  timeRef: React.RefObject<number>
}

const matrix = new THREE.Matrix4()
const colour = new THREE.Color()

/** Every object as one instanced mesh: 391 dots, one draw call. */
export function DebrisPoints({ rows, capacity, timeRef }: Props) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const invalidate = useThree((s) => s.invalidate)

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    mesh.count = rows.length
    rows.forEach((r, i) => mesh.setColorAt(i, colour.set(DIRECTION_COLOR[r.disposal.direction])))
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [rows])

  // While paused, frames are drawn only on request.
  useEffect(() => invalidate(), [rows, invalidate])

  useFrame(({ camera, size }) => {
    const mesh = meshRef.current
    if (!mesh) return
    const fov = (camera as THREE.PerspectiveCamera).fov * THREE.MathUtils.DEG2RAD
    const perPx = (2 * Math.tan(fov / 2)) / size.height // scene units per pixel, at distance 1
    rows.forEach((r, i) => {
      const [x, y, z] = toScene(orbitPosition(r, timeRef.current))
      const distance = Math.hypot(x - camera.position.x, y - camera.position.y, z - camera.position.z)
      const s = DOT_RADIUS_PX * perPx * distance
      mesh.setMatrixAt(i, matrix.makeScale(s, s, s).setPosition(x, y, z))
    })
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    // The mesh's bounds are those of one dot at the centre, so culling would hide all of them.
    <instancedMesh ref={meshRef} args={[undefined, undefined, capacity]} frustumCulled={false}>
      <sphereGeometry args={[1, 10, 8]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  )
}
