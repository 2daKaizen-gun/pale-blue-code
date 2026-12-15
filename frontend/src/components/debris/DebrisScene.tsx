import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ComponentRef,
  type MouseEvent,
  type PointerEvent,
  type WheelEvent,
} from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line, OrbitControls, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { orbitPath, orbitPosition } from '../../lib/debris/orbit'
import { advance, earthAngle, followCamera, toScene, type Speed } from '../../lib/debris/scene'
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
const ZOOM_STEP = 1.3

interface Props {
  rows: DebrisRow[]
  capacity: number
  epoch: string
  selected: DebrisRow
  onSelect: (id: number) => void
  speed: Speed
  following: boolean
  /** Turning the globe by hand takes the view back. */
  onTurn: () => void
  reducedMotion: boolean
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

/** Keeps the selected object on the near side of the Earth. */
function Follower({
  row,
  timeRef,
  reducedMotion,
}: {
  row: DebrisRow
  timeRef: React.RefObject<number>
  reducedMotion: boolean
}) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => invalidate(), [row, invalidate])
  useFrame(({ camera }, delta) => {
    const from = camera.position.toArray()
    const to = followCamera(from, toScene(orbitPosition(row, timeRef.current)), reducedMotion ? Infinity : delta)
    camera.position.set(...to)
    camera.lookAt(0, 0, 0)
    // While paused, frames are drawn only on request: keep asking until the camera has arrived.
    if (Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) > 1e-4) invalidate()
  })
  return null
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
  following,
  onTurn,
  reducedMotion,
  onLost,
}: Props) {
  const timeRef = useRef(0)
  const pickRef = useRef<Pick>(null)
  const pressRef = useRef({ x: 0, y: 0, touch: false })
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null)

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
    if (following && e.buttons !== 0) {
      const dx = Math.abs(e.clientX - pressRef.current.x)
      const dy = Math.abs(e.clientY - pressRef.current.y)
      // A finger moving up or down is scrolling the page, not turning the globe.
      if ((dx > DRAG_PX && dx > dy) || (!pressRef.current.touch && dy > DRAG_PX)) onTurn()
    }
    if (e.pointerType !== 'mouse' || e.buttons !== 0) return
    e.currentTarget.style.cursor = pickAt(e, REACH_PX.mouse) === null ? 'grab' : 'pointer'
  }

  // The wheel scrolls the page, as everywhere else on it. With Ctrl (or a trackpad pinch) it zooms.
  function onWheelCapture(e: WheelEvent<HTMLDivElement>) {
    if (!e.ctrlKey) e.stopPropagation()
  }

  const zoomButton =
    'h-9 w-9 rounded border border-cosmos-border bg-cosmos-surface text-lg leading-none text-cosmos-text transition-colors hover:border-cosmos-nebula'

  return (
    <div className="relative h-full">
      <Canvas
        role="img"
        aria-label={`지구와 그 주변을 도는 로켓 몸체 ${rows.length}개. 같은 내용이 아래 목록에 있습니다.`}
        // A finger moving up or down scrolls the page; sideways it turns the globe.
        className="!touch-pan-y [&_*]:!touch-pan-y"
        onWheelCapture={onWheelCapture}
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
        {following && <Follower row={selected} timeRef={timeRef} reducedMotion={reducedMotion} />}
        {/* The texture suspends here, so the canvas itself is never unmounted while it loads. */}
        <Suspense fallback={null}>
          <Earth epochMs={Date.parse(epoch)} timeRef={timeRef} />
        </Suspense>
        <OrbitControls
          ref={controlsRef}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minDistance={1.8}
          maxDistance={8}
        />
      </Canvas>
      {/* In this library dollyOut brings the camera closer and dollyIn moves it away. */}
      <div className="absolute bottom-3 right-3 flex flex-col gap-2">
        <button
          type="button"
          aria-label="크게 보기"
          className={zoomButton}
          onClick={() => controlsRef.current?.dollyOut(ZOOM_STEP)}
        >
          +
        </button>
        <button
          type="button"
          aria-label="작게 보기"
          className={zoomButton}
          onClick={() => controlsRef.current?.dollyIn(ZOOM_STEP)}
        >
          −
        </button>
      </div>
    </div>
  )
}
