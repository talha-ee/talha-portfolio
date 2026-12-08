import { RoundedBox, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { COLORS, FONT_MONO } from './constants'
import { basicVertex, dieFragment } from './shaders'

const PINS = 18
const PADS = 14

/**
 * A QFP-style AI accelerator package with an exposed, living die:
 * gold leads, bond wires, laser marking and a procedural silicon shader.
 */
export default function Chip({ size = 3.6, intensity = 1, seed = 1, label = 'TA-26 · NERV-V', sublabel = 'SKY130 HD · RTL→GDSII', onHover, ...props }) {
  const die = size * 0.5
  const subTop = 0.14
  const dieTop = subTop + 0.09
  const pinRef = useRef()
  const footRef = useRef()
  const padRef = useRef()
  const dieMatRef = useRef()
  const hover = useRef(0)

  const uniforms = useMemo(() => ({
    uTime: { value: seed * 3.7 },
    uIntensity: { value: intensity },
    uHover: { value: 0 },
    uSeed: { value: seed * 1.37 },
    uColA: { value: new THREE.Color(COLORS.mint) },
    uColB: { value: new THREE.Color(COLORS.amber) },
  }), [intensity, seed])

  const wires = useMemo(() => {
    const points = []
    const padR = die / 2 + size * 0.11
    const a = new THREE.Vector3()
    const b = new THREE.Vector3()
    const c = new THREE.Vector3()
    const curve = new THREE.QuadraticBezierCurve3(a, c, b)
    for (let side = 0; side < 4; side += 1) {
      for (let i = 0; i < PADS; i += 1) {
        const u = (i - (PADS - 1) / 2) * ((die * 0.82) / PADS)
        const pu = (i - (PADS - 1) / 2) * ((padR * 1.7) / PADS)
        const rot = (side * Math.PI) / 2
        const cos = Math.cos(rot)
        const sin = Math.sin(rot)
        const map = (x, z, y, out) => out.set(x * cos - z * sin, y, x * sin + z * cos)
        map(u, die / 2 - 0.05, dieTop, a)
        map(pu, padR, subTop + 0.01, b)
        map((u + pu) / 2, (die / 2 + padR) / 2, dieTop + 0.22, c)
        const samples = curve.getPoints(10)
        for (let s = 0; s < samples.length - 1; s += 1) points.push(samples[s].x, samples[s].y, samples[s].z, samples[s + 1].x, samples[s + 1].y, samples[s + 1].z)
      }
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
    return geometry
  }, [die, size, dieTop])

  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const s = new THREE.Vector3(1, 1, 1)
    const p = new THREE.Vector3()
    const up = new THREE.Vector3(0, 1, 0)
    const pitch = (size * 0.86) / PINS
    const pinLen = size * 0.09
    let index = 0
    for (let side = 0; side < 4; side += 1) {
      const rot = (side * Math.PI) / 2
      q.setFromAxisAngle(up, -rot)
      for (let i = 0; i < PINS; i += 1) {
        const u = (i - (PINS - 1) / 2) * pitch
        const cos = Math.cos(rot)
        const sin = Math.sin(rot)
        const r = size / 2 + pinLen / 2 - 0.02
        p.set(u * cos - r * sin, -0.02, u * sin + r * cos)
        m.compose(p, q, s)
        pinRef.current.setMatrixAt(index, m)
        const rf = size / 2 + pinLen - 0.01
        p.set(u * cos - rf * sin, -0.12, u * sin + rf * cos)
        m.compose(p, q, s)
        footRef.current.setMatrixAt(index, m)
        index += 1
      }
    }
    pinRef.current.instanceMatrix.needsUpdate = true
    footRef.current.instanceMatrix.needsUpdate = true

    const padR = die / 2 + size * 0.11
    index = 0
    for (let side = 0; side < 4; side += 1) {
      const rot = (side * Math.PI) / 2
      q.setFromAxisAngle(up, -rot)
      for (let i = 0; i < PADS; i += 1) {
        const pu = (i - (PADS - 1) / 2) * ((padR * 1.7) / PADS)
        const cos = Math.cos(rot)
        const sin = Math.sin(rot)
        p.set(pu * cos - padR * sin, subTop + 0.004, pu * sin + padR * cos)
        m.compose(p, q, s)
        padRef.current.setMatrixAt(index, m)
        index += 1
      }
    }
    padRef.current.instanceMatrix.needsUpdate = true
  }, [size, die])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    if (dieMatRef.current) {
      dieMatRef.current.uniforms.uTime.value += dt
      dieMatRef.current.uniforms.uHover.value = THREE.MathUtils.damp(
        dieMatRef.current.uniforms.uHover.value,
        hover.current,
        5,
        dt,
      )
    }
  })

  const pitch = (size * 0.86) / PINS
  const pinLen = size * 0.09

  return (
    <group {...props}>
      {/* Substrate / package body */}
      <RoundedBox args={[size, 0.28, size]} radius={0.05} smoothness={4}>
        <meshPhysicalMaterial color="#0a110f" roughness={0.42} metalness={0.25} clearcoat={0.8} clearcoatRoughness={0.35} />
      </RoundedBox>

      {/* Leads */}
      <instancedMesh ref={pinRef} args={[null, null, PINS * 4]}>
        <boxGeometry args={[pitch * 0.48, 0.035, pinLen]} />
        <meshStandardMaterial color={COLORS.gold} metalness={1} roughness={0.22} />
      </instancedMesh>
      <instancedMesh ref={footRef} args={[null, null, PINS * 4]}>
        <boxGeometry args={[pitch * 0.48, 0.2, 0.035]} />
        <meshStandardMaterial color={COLORS.gold} metalness={1} roughness={0.22} />
      </instancedMesh>

      {/* Bond pads + wires */}
      <instancedMesh ref={padRef} args={[null, null, PADS * 4]}>
        <boxGeometry args={[size * 0.022, 0.008, size * 0.035]} />
        <meshStandardMaterial color={COLORS.gold} metalness={1} roughness={0.3} />
      </instancedMesh>
      <lineSegments geometry={wires}>
        <lineBasicMaterial color="#f2c46a" transparent opacity={0.75} />
      </lineSegments>

      {/* Seal ring */}
      <mesh position={[0, subTop + 0.006, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[die * 0.74, die * 0.77, 4, 1]} />
        <meshStandardMaterial color={COLORS.gold} metalness={1} roughness={0.3} side={THREE.DoubleSide} />
      </mesh>

      {/* Die */}
      <mesh position={[0, subTop + 0.045, 0]}>
        <boxGeometry args={[die, 0.09, die]} />
        <meshStandardMaterial color="#0d1418" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh
        position={[0, dieTop + 0.001, 0]}
        rotation-x={-Math.PI / 2}
        onPointerOver={(e) => { e.stopPropagation(); hover.current = 1; onHover?.(true) }}
        onPointerOut={() => { hover.current = 0; onHover?.(false) }}
      >
        <planeGeometry args={[die, die]} />
        <shaderMaterial ref={dieMatRef} vertexShader={basicVertex} fragmentShader={dieFragment} uniforms={uniforms} toneMapped={false} fog={false} />
      </mesh>

      {/* Laser marking */}
      <Text font={FONT_MONO} position={[-size * 0.44, subTop + 0.003, size * 0.43]} rotation-x={-Math.PI / 2} fontSize={size * 0.032} color="#4d6a63" anchorX="left" anchorY="bottom" letterSpacing={0.08}>
        {label}
      </Text>
      <Text font={FONT_MONO} position={[size * 0.44, subTop + 0.003, size * 0.43]} rotation-x={-Math.PI / 2} fontSize={size * 0.024} color="#3a524c" anchorX="right" anchorY="bottom" letterSpacing={0.08}>
        {sublabel}
      </Text>
      <mesh position={[-size * 0.42, subTop + 0.003, -size * 0.42]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[size * 0.018, 24]} />
        <meshStandardMaterial color="#1b2a27" roughness={0.9} />
      </mesh>
    </group>
  )
}
