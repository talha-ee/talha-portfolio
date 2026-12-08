import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { COLORS, FONT_DISPLAY, FONT_MONO } from './constants'
import { STATION } from './layout'
import { basicVertex, plateFragment } from './shaders'

const STACK_LAYERS = [
  { id: 'gds', idx: 'L6', name: 'GDSII & Physical Signoff', stack: 'KLayout · DRC / LVS · Padring', color: COLORS.gold, dir: 0 },
  { id: 'pnr', idx: 'L5', name: 'Place, CTS & Routing', stack: 'Cadence Innovus · OpenROAD · PDN', color: COLORS.amber, dir: 1 },
  { id: 'syn', idx: 'L4', name: 'Synthesis & Timing (STA)', stack: 'Cadence Genus · Yosys · OpenSTA', color: COLORS.mint, dir: 0 },
  { id: 'rtl', idx: 'L3', name: 'Systolic Microarchitecture', stack: 'Verilog · SystemVerilog · Verilator', color: COLORS.teal, dir: 1 },
  { id: 'alu', idx: 'L2', name: 'Custom Low-Bit Arithmetic', stack: 'Radix-4 Booth · Baugh–Wooley · LIF', color: COLORS.ice, dir: 0 },
  { id: 'mdl', idx: 'L1', name: 'Quantized AI Workloads', stack: 'INT4 / INT8 / BF16 · LLM & 1D-CNN', color: COLORS.copper, dir: 1 },
]

function StackPlate({ layer, index, total, activeIndex, setActiveIndex }) {
  const groupRef = useRef()
  const matRef = useRef()
  const isSelected = activeIndex === index
  const baseY = ((total - 1) / 2 - index) * 0.56

  const uniforms = useMemo(() => ({
    uColor: { value: new THREE.Color(layer.color) },
    uDir: { value: layer.dir },
    uTime: { value: index * 1.9 },
    uOpacity: { value: 0.85 },
    uSeed: { value: (index + 1) * 7.13 },
  }), [layer.color, layer.dir, index])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    if (matRef.current) {
      matRef.current.uniforms.uTime.value += dt * (isSelected ? 1.8 : 1.0)
      matRef.current.uniforms.uOpacity.value = THREE.MathUtils.damp(
        matRef.current.uniforms.uOpacity.value,
        activeIndex === null ? 0.88 : isSelected ? 1.15 : 0.42,
        6,
        dt,
      )
    }
    if (groupRef.current) {
      const targetX = isSelected ? 0.34 : 0
      const targetZ = isSelected ? 0.32 : 0
      groupRef.current.position.x = THREE.MathUtils.damp(groupRef.current.position.x, targetX, 7, dt)
      groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, targetZ, 7, dt)
      groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, baseY, 7, dt)
    }
  })

  return (
    <group ref={groupRef} position={[0, baseY, 0]}>
      {/* Plate glass base */}
      <mesh
        rotation-x={-Math.PI / 2}
        onPointerOver={(e) => {
          e.stopPropagation()
          setActiveIndex(index)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setActiveIndex((prev) => (prev === index ? null : prev))
          document.body.style.cursor = ''
        }}
        onClick={(e) => {
          e.stopPropagation()
          setActiveIndex((prev) => (prev === index ? null : index))
        }}
      >
        <planeGeometry args={[2.65, 2.65]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={basicVertex}
          fragmentShader={plateFragment}
          uniforms={uniforms}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Corner registration pins */}
      {[[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].map(([cx, cz]) => (
        <mesh key={`${cx}-${cz}`} position={[cx, 0, cz]}>
          <boxGeometry args={[0.055, 0.045, 0.055]} />
          <meshBasicMaterial color={layer.color} />
        </mesh>
      ))}

      {/* 3D Callout label floating on the inner/left side of each metal layer */}
      <group position={[-1.46, 0.02, 0.45]} rotation={[0, 0.52, 0]}>
        <Text font={FONT_MONO} position={[0, 0.08, 0]} fontSize={0.084} color={layer.color} anchorX="right" letterSpacing={0.07}>
          {`${layer.stack} // ${layer.idx}`}
        </Text>
        <Text font={FONT_DISPLAY} position={[0, -0.07, 0]} fontSize={0.125} color={isSelected ? '#ffffff' : '#cfe6e1'} anchorX="right">
          {layer.name}
        </Text>
      </group>
    </group>
  )
}

export default function AboutStackStation() {
  const [activeIndex, setActiveIndex] = useState(null)
  const rootRef = useRef()
  const viasRef = useRef()

  const viaGeo = useMemo(() => {
    const pts = []
    for (let x = -1.2; x <= 1.2; x += 0.6) {
      for (let z = -1.2; z <= 1.2; z += 0.6) {
        if (Math.abs(x) < 0.01 && Math.abs(z) < 0.01) continue
        pts.push(x, -1.55, z, x, 1.55, z)
      }
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return geo
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    if (rootRef.current) {
      const targetRotY = -0.52 + Math.sin(t * 0.35) * 0.08
      rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, targetRotY, 4, dt)
    }
  })

  return (
    <group position={[0.72, -0.05, STATION.about]}>
      <pointLight position={[0, 2.2, 2.2]} intensity={2.2} distance={10} color={COLORS.mint} />
      <pointLight position={[-2, -1.8, 1.5]} intensity={1.6} distance={9} color={COLORS.amber} />

      <group ref={rootRef} rotation={[0.2, -0.52, 0]}>
        {/* Vertical inter-layer silicon vias */}
        <lineSegments ref={viasRef} geometry={viaGeo}>
          <lineBasicMaterial color="#2c6f63" transparent opacity={0.32} />
        </lineSegments>

        {STACK_LAYERS.map((layer, index) => (
          <StackPlate
            key={layer.id}
            layer={layer}
            index={index}
            total={STACK_LAYERS.length}
            activeIndex={activeIndex}
            setActiveIndex={setActiveIndex}
          />
        ))}
      </group>
    </group>
  )
}
