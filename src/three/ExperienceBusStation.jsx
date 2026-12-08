import { RoundedBox, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { experience } from '../portfolio-data'
import { COLORS, FONT_DISPLAY, FONT_MONO } from './constants'
import { busCurve, busPoint } from './layout'
import { basicVertex, busFragment } from './shaders'

export default function ExperienceBusStation() {
  const matARef = useRef()
  const matBRef = useRef()
  const uniformsA = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(COLORS.mint) },
    uSpeed: { value: 0.35 },
    uDensity: { value: 14 },
    uGlow: { value: 0.22 },
  }), [])

  const uniformsB = useMemo(() => ({
    uTime: { value: 1.7 },
    uColor: { value: new THREE.Color(COLORS.amber) },
    uSpeed: { value: 0.27 },
    uDensity: { value: 11 },
    uGlow: { value: 0.18 },
  }), [])

  const tubeMain = useMemo(() => new THREE.TubeGeometry(busCurve, 140, 0.055, 10, false), [])
  const offsetCurve = useMemo(() => {
    const pts = busCurve.points.map((p) => new THREE.Vector3(p.x + 0.34, p.y - 0.12, p.z))
    return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.4)
  }, [])
  const tubeAux = useMemo(() => new THREE.TubeGeometry(offsetCurve, 140, 0.032, 8, false), [offsetCurve])

  const nodes = useMemo(() => experience.map((item, idx) => {
    const t = 0.08 + (idx / Math.max(1, experience.length - 1)) * 0.84
    const pos = busPoint(t, new THREE.Vector3())
    return { item, idx, pos }
  }), [])

  const ringRefs = useRef([])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    if (matARef.current) matARef.current.uniforms.uTime.value += dt
    if (matBRef.current) matBRef.current.uniforms.uTime.value += dt
    const t = state.clock.elapsedTime
    ringRefs.current.forEach((ring, i) => {
      if (ring) ring.rotation.z = t * (i % 2 === 0 ? 0.5 : -0.4)
    })
  })

  return (
    <group>
      {/* Multi-lane glowing data-bus tubes */}
      <mesh geometry={tubeMain}>
        <shaderMaterial
          ref={matARef}
          vertexShader={basicVertex}
          fragmentShader={busFragment}
          uniforms={uniformsA}
          transparent
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh geometry={tubeAux}>
        <shaderMaterial
          ref={matBRef}
          vertexShader={basicVertex}
          fragmentShader={busFragment}
          uniforms={uniformsB}
          transparent
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* 3D Silicon transceiver stations for each career role */}
      {nodes.map(({ item, idx, pos }) => {
        const accent = idx === 0 ? COLORS.amber : COLORS.mint
        return (
          <group key={`${item.org}-${idx}`} position={[pos.x, pos.y, pos.z]}>
            {/* Transceiver node core */}
            <mesh>
              <octahedronGeometry args={[0.2, 0]} />
              <meshStandardMaterial color="#0b1f1c" emissive={accent} emissiveIntensity={1.2} />
            </mesh>
            <mesh ref={(el) => { ringRefs.current[idx] = el }}>
              <ringGeometry args={[0.32, 0.355, 6]} />
              <meshBasicMaterial color={accent} side={THREE.DoubleSide} transparent opacity={0.65} />
            </mesh>

            {/* Floating 3D role placard */}
            <group position={[-0.25, 0.72, 0]} rotation={[0, -0.22, 0]}>
              <RoundedBox args={[2.5, 0.76, 0.07]} radius={0.04} smoothness={3}>
                <meshStandardMaterial
                  color="#081316"
                  emissive={accent}
                  emissiveIntensity={0.22}
                  metalness={0.65}
                  roughness={0.3}
                />
              </RoundedBox>
              <Text
                font={FONT_MONO}
                position={[-1.12, 0.2, 0.045]}
                fontSize={0.078}
                color={accent}
                anchorX="left"
                letterSpacing={0.08}
              >
                {`0${idx + 1} // ${item.period.toUpperCase()}`}
              </Text>
              <Text
                font={FONT_DISPLAY}
                position={[-1.12, 0.0, 0.045]}
                fontSize={0.115}
                color="#eef9f6"
                anchorX="left"
              >
                {item.role.length > 34 ? `${item.role.slice(0, 32)}…` : item.role}
              </Text>
              <Text
                font={FONT_MONO}
                position={[-1.12, -0.2, 0.045]}
                fontSize={0.075}
                color="#84afa7"
                anchorX="left"
              >
                {item.org.length > 38 ? `${item.org.slice(0, 36)}…` : item.org}
              </Text>
            </group>
          </group>
        )
      })}
    </group>
  )
}
