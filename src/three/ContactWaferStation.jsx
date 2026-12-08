import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { scrollState } from '../store'
import { COLORS, FONT_MONO } from './constants'
import { STATION } from './layout'
import { waferFragment, waferVertex } from './shaders'

export default function ContactWaferStation() {
  const waferGroup = useRef()
  const outerRing = useRef()
  const waferMatRef = useRef()
  const [hovered, setHovered] = useState(false)

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
  }), [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    if (waferMatRef.current) {
      waferMatRef.current.uniforms.uTime.value += dt * (hovered ? 1.7 : 1.0)
    }
    const t = state.clock.elapsedTime

    if (outerRing.current) {
      outerRing.current.rotation.z = t * 0.08
    }
    if (waferGroup.current) {
      const px = scrollState.pointer.x * 0.2
      const py = scrollState.pointer.y * 0.16
      const tx = -0.32 - py + Math.sin(t * 0.4) * 0.04
      const ty = -0.34 + px + Math.cos(t * 0.32) * 0.05
      waferGroup.current.rotation.x = THREE.MathUtils.damp(waferGroup.current.rotation.x, tx, 5, dt)
      waferGroup.current.rotation.y = THREE.MathUtils.damp(waferGroup.current.rotation.y, ty, 5, dt)
    }
  })

  return (
    <group position={[0.6, 0.05, STATION.contact]}>
      <pointLight position={[0, 2.2, 2.5]} intensity={hovered ? 3.6 : 2.5} distance={12} color={COLORS.mint} />
      <pointLight position={[2.2, -1.6, 2]} intensity={1.8} distance={10} color={COLORS.amber} />

      <group
        ref={waferGroup}
        rotation={[-0.32, -0.34, 0]}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = ''
        }}
      >
        {/* 300mm Thin-film iridescent patterned silicon wafer */}
        <mesh>
          <planeGeometry args={[4.4, 4.4]} />
          <shaderMaterial
            ref={waferMatRef}
            vertexShader={waferVertex}
            fragmentShader={waferFragment}
            uniforms={uniforms}
            side={THREE.DoubleSide}
            transparent
          />
        </mesh>

        {/* Precision wafer chuck & calibration rings */}
        <mesh position={[0, 0, -0.05]}>
          <ringGeometry args={[2.22, 2.38, 80]} />
          <meshStandardMaterial color="#101f1e" metalness={0.85} roughness={0.25} side={THREE.DoubleSide} />
        </mesh>
        <mesh ref={outerRing} position={[0, 0, -0.08]}>
          <ringGeometry args={[2.52, 2.55, 72]} />
          <meshBasicMaterial color={COLORS.mint} transparent opacity={0.38} side={THREE.DoubleSide} />
        </mesh>

        {/* Etched wafer fab lot ID */}
        <Text
          font={FONT_MONO}
          position={[0, -2.35, 0.04]}
          fontSize={0.105}
          color={COLORS.mint}
          anchorX="center"
          letterSpacing={0.12}
        >
          LOT: TALHA-ALAM-2026 // 300MM KGD READY
        </Text>
        <Text
          font={FONT_MONO}
          position={[0, 2.45, 0.04]}
          fontSize={0.095}
          color={COLORS.amber}
          anchorX="center"
          letterSpacing={0.1}
        >
          OPEN TO CHIP ARCHITECTURE & RESEARCH COLLABORATION
        </Text>
      </group>
    </group>
  )
}
