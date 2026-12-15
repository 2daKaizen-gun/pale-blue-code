import { Suspense, useEffect, useMemo, useRef, type MouseEvent, type PointerEvent } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line, OrbitControls, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { orbitPath } from '../../lib/debris/orbit'
import { advance, earthAngle, toScene, type Speed } from '../../lib/debris/scene'
import { DebrisPoints, type Pick } from './DebrisPoints'
import { DIRECTION_COLOR, type DebrisRow } from './debrisCopy'

/**
 * The Earth and the rocket bodies around it (13-4). Loaded only when DebrisView asks for it, so
 * three.js is never part of another page.
 *
 * One unit is one Earth radius, for the Earth and for every height.
 */

const DPR: [number, number] = [1, 2]
const CAMERA = { position: [2.6, 1.6, 2.6] as [number, number, number], fov: 40, near: 0.01, far: 50 }

/** How close a click has to land: a fingertip needs more room than a mouse pointer. */
const REACH_PX = { mouse: 10, touch: 24 }
/** Moving further than this between press and release turns the view; it is not a click. */
const DRAG_PX = 6

interface Props {
  rows: DebrisRow[]
  capacity: number
  epoch: string
  selected: DebrisRow
  onSelect: (id: number) => void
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

/**
 * Light from where the viewer is. It only gives the globe its shape: a fixed light would leave half
 * of it dark and look like the real night side. Kept low, so the dots stand out over deserts and ice.
 */
function CameraLight() {
  const ref = useRef<THREE.DirectionalLight>(null)
  useFrame(({ camera }) => {
    ref.current?.position.copy(camera.position)
  })
  return <directionalLight ref={ref} intensity={0.9} />
}

function SelectedOrbit({ row }: { row: DebrisRow }) {
  const points = useMemo(() => orbitPath(row).map(toScene), [row])
  return <Line points={points} color={DIRECTION_COLOR[row.disposal.direction]} lineWidth={1.5} />
}

function ContextGuard({ onLost }: { onLost: () => void }) {
  const canvas = useThree((s) => s.gl.domElement)
  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onLost)
    return () => canvas.removeEventListener('webglcontextlost', onLost)
  }, [canvas, onLost])
  return null
}

export default function DebrisScene({
  rows,
  capacity,
  epoch,
  selected,
  onSelect,
  speed,
  onLost,
}: Props) {
  const timeRef = useRef(0)
  const pickRef = useRef<Pick>(null)
  const pressRef = useRef({ x: 0, y: 0, touch: false })

  function pickAt(e: MouseEvent<HTMLDivElement>, reachPx: number) {
    const box = e.currentTarget.getBoundingClientRect()
    return pickRef.current?.(e.clientX - box.left, e.clientY - box.top, reachPx) ?? null
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    pressRef.current = { x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse' }
  }

  function onClick(e: MouseEvent<HTMLDivElement>) {
    const press = pressRef.current
    if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > DRAG_PX) return
    const id = pickAt(e, press.touch ? REACH_PX.touch : REACH_PX.mouse)
    if (id !== null) onSelect(id)
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse' || e.buttons !== 0) return
    e.currentTarget.style.cursor = pickAt(e, REACH_PX.mouse) === null ? 'grab' : 'pointer'
  }

  return (
    <Canvas
      dpr={DPR}
      camera={CAMERA}
      frameloop={speed === 0 ? 'demand' : 'always'}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onClick={onClick}
    >
      <ContextGuard onLost={onLost} />
      <Clock timeRef={timeRef} speed={speed} />
      <ambientLight intensity={0.6} />
      <CameraLight />
      <DebrisPoints
        rows={rows}
        capacity={capacity}
        timeRef={timeRef}
        selectedId={selected.id}
        pickRef={pickRef}
      />
      <SelectedOrbit row={selected} />
      {/* The texture suspends here, so the canvas itself is never unmounted while it loads. */}
      <Suspense fallback={null}>
        <Earth epochMs={Date.parse(epoch)} timeRef={timeRef} />
      </Suspense>
      <OrbitControls enablePan={false} enableDamping dampingFactor={0.08} minDistance={1.8} maxDistance={8} />
    </Canvas>
  )
}
