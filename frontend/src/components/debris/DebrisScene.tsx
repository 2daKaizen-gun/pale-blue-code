import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { advance, earthAngle, type Speed } from '../../lib/debris/scene'
import { DebrisPoints } from './DebrisPoints'
import type { DebrisRow } from './debrisCopy'

/**
 * The Earth and the rocket bodies around it (13-4). Loaded only when DebrisView asks for it, so
 * three.js is never part of another page.
 *
 * One unit is one Earth radius, for the Earth and for every height.
 */

const DPR: [number, number] = [1, 2]
const CAMERA = { position: [2.6, 1.6, 2.6] as [number, number, number], fov: 40, near: 0.01, far: 50 }

interface Props {
  rows: DebrisRow[]
  capacity: number
  epoch: string
  speed: Speed
  /** The browser took the drawing context away: the page goes on without 3D. */
  onLost: () => void
}

function Clock({ timeRef, speed }: { timeRef: React.RefObject<number>; speed: Speed }) {
  useFrame((_, delta) => {
    timeRef.current = advance(timeRef.current, delta, speed)
  })
  return null
}

function Earth({ epochMs, timeRef }: { epochMs: number; timeRef: React.RefObject<number> }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const map = useTexture('/textures/planets/earth.jpg')
  useFrame(() => {
    if (meshRef.current) meshRef.current.rotation.y = earthAngle(epochMs, timeRef.current)
  })
  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1, 64, 48]} />
      <meshStandardMaterial map={map} roughness={1} />
    </mesh>
  )
}

function ContextGuard({ onLost }: { onLost: () => void }) {
  const canvas = useThree((s) => s.gl.domElement)
  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onLost)
    return () => canvas.removeEventListener('webglcontextlost', onLost)
  }, [canvas, onLost])
  return null
}

export default function DebrisScene({ rows, capacity, epoch, speed, onLost }: Props) {
  const timeRef = useRef(0)
  return (
    <Canvas dpr={DPR} camera={CAMERA} frameloop={speed === 0 ? 'demand' : 'always'}>
      <ContextGuard onLost={onLost} />
      <Clock timeRef={timeRef} speed={speed} />
      {/* Light only to give the globe its shape, not the real position of the Sun. Kept low, so the
          dots stand out over deserts and ice. */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 3, 5]} intensity={1} />
      <DebrisPoints rows={rows} capacity={capacity} timeRef={timeRef} />
      {/* The texture suspends here, so the canvas itself is never unmounted while it loads. */}
      <Suspense fallback={null}>
        <Earth epochMs={Date.parse(epoch)} timeRef={timeRef} />
      </Suspense>
      <OrbitControls enablePan={false} enableDamping dampingFactor={0.08} minDistance={1.8} maxDistance={8} />
    </Canvas>
  )
}
