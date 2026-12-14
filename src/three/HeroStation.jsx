import { Line, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { scrollState } from '../store'
import Chip from './Chip'
import { COLORS, FONT_MONO } from './constants'
import { STATION } from './layout'

const CALLOUTS = [
  { pos: [0.1, 2.08, 0.3], anchor: [0.05, 1.05, 0.2], tag: 'POST-ROUTE EFFICIENCY', val: '2.22 TOPS/W · 1.19 mW IDLE', color: COLORS.mint, align: 'center' },
  { pos: [-1.45, 1.38, 0.35], anchor: [-0.92, 0.68, 0.22], tag: '46-PAD GDSII SIGNOFF', val: '0 DRC / LVS · 9-CORNER HOLD', color: COLORS.amber, align: 'center' },
  { pos: [0.0, -2.06, 0.3], anchor: [0.0, -1.08, 0.18], tag: '13-MODEL GATE-LEVEL', val: '86M–32.5B · 0 BIT MISMATCHES', color: COLORS.ice, align: 'center' },
]

export default function HeroStation() {
  const spinGroup = useRef()
  const ringA = useRef()
  const ringB = useRef()
  const [hovered, setHovered] = useState(false)
  const drag = useRef({ active: false, lastX: 0, lastY: 0, rotX: 0, rotY: 0 })

  const traceGeo = useMemo(() => {
    const pts = []
    for (let side = 0; side < 4; side += 1) {
      const angle = (side * Math.PI) / 2
      const cos = Math.cos(angle)
      const sin = Math.sin(angle)
      for (let i = -5; i <= 5; i += 1) {
        const u = i * 0.28
        const x0 = u * cos - 2.05 * sin
        const y0 = u * sin + 2.05 * cos
        const x1 = u * 1.45 * cos - 3.6 * sin
        const y1 = u * 1.45 * sin + 3.6 * cos
        pts.push(x0, y0, -0.25, x1, y1, -0.55)
      }
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return geo
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    if (ringA.current) ringA.current.rotation.z = t * 0.14
    if (ringB.current) ringB.current.rotation.z = -t * 0.09

    if (spinGroup.current) {
      if (!drag.current.active) {
        drag.current.rotX = THREE.MathUtils.damp(drag.current.rotX, 0, 2.5, dt)
        drag.current.rotY = THREE.MathUtils.damp(drag.current.rotY, 0, 2.5, dt)
      }
      const px = scrollState.pointer.x * 0.18
      const py = scrollState.pointer.y * 0.14
      const targetX = 0.68 - py + drag.current.rotX + Math.sin(t * 0.55) * 0.04
      const targetY = -0.44 + px + drag.current.rotY + Math.cos(t * 0.42) * 0.06
      spinGroup.current.rotation.x = THREE.MathUtils.damp(spinGroup.current.rotation.x, targetX, 6, dt)
      spinGroup.current.rotation.y = THREE.MathUtils.damp(spinGroup.current.rotation.y, targetY, 6, dt)
      spinGroup.current.position.y = Math.sin(t * 0.8) * 0.07
    }
  })

  return (
    <group position={[0.4, 0.05, STATION.hero]}>
      <pointLight position={[0, 1.8, 2.6]} intensity={hovered ? 4.2 : 2.6} distance={10} color={COLORS.mint} />
      <pointLight position={[2.5, -1.5, 1.5]} intensity={1.8} distance={9} color={COLORS.amber} />

      {/* Interactive draggable 3D chip centerpiece */}
      <group
        ref={spinGroup}
        rotation={[0.68, -0.44, 0.12]}
        onPointerDown={(e) => {
          e.stopPropagation()
          e.target.setPointerCapture?.(e.pointerId)
          drag.current.active = true
          drag.current.lastX = e.clientX
          drag.current.lastY = e.clientY
          document.body.style.cursor = 'grabbing'
        }}
        onPointerMove={(e) => {
          if (!drag.current.active) return
          const dx = e.clientX - drag.current.lastX
          const dy = e.clientY - drag.current.lastY
          drag.current.lastX = e.clientX
          drag.current.lastY = e.clientY
          drag.current.rotY += dx * 0.009
          drag.current.rotX += dy * 0.009
        }}
        onPointerUp={(e) => {
          e.target.releasePointerCapture?.(e.pointerId)
          drag.current.active = false
          document.body.style.cursor = hovered ? 'grab' : ''
        }}
      >
        <Chip
          size={3.45}
          intensity={1.18}
          seed={1}
          label="TA-26 · NERV-V"
          sublabel="SKY130 46-PAD · 2.22 TOPS/W"
          onHover={(v) => {
            setHovered(v)
            if (!drag.current.active) document.body.style.cursor = v ? 'grab' : ''
          }}
        />
      </group>

      {/* Radiating PCB escape traces & telemetry rings */}
      <group rotation={[0.18, -0.22, 0]}>
        <lineSegments geometry={traceGeo}>
          <lineBasicMaterial color={COLORS.mint} transparent opacity={0.26} />
        </lineSegments>

        <mesh ref={ringA} position={[0, 0, -0.65]}>
          <ringGeometry args={[2.85, 2.88, 72]} />
          <meshBasicMaterial color={COLORS.mint} transparent opacity={0.28} side={THREE.DoubleSide} />
        </mesh>
        <mesh ref={ringB} position={[0, 0, -0.9]}>
          <ringGeometry args={[3.45, 3.47, 6]} />
          <meshBasicMaterial color={COLORS.amber} transparent opacity={0.22} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* 3D Holographic telemetry callouts */}
      {CALLOUTS.map((c) => (
        <group key={c.tag}>
          <Line
            points={[c.anchor, [c.pos[0] * 0.78, c.pos[1], c.pos[2]], c.pos]}
            color={c.color}
            lineWidth={1}
            transparent
            opacity={0.45}
          />
          <mesh position={c.anchor}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshBasicMaterial color={c.color} />
          </mesh>
          <Text
            font={FONT_MONO}
            position={[c.pos[0], c.pos[1] + 0.11, c.pos[2]]}
            fontSize={0.092}
            color={c.color}
            anchorX={c.align}
            letterSpacing={0.11}
          >
            {c.tag}
          </Text>
          <Text
            font={FONT_MONO}
            position={[c.pos[0], c.pos[1] - 0.06, c.pos[2]]}
            fontSize={0.122}
            color="#e7f7f3"
            anchorX={c.align}
            letterSpacing={0.04}
          >
            {c.val}
          </Text>
        </group>
      ))}
    </group>
  )
}
