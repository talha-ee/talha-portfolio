import { Environment, Lightformer, Text } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { COLORS, FONT_MONO, mulberry32 } from './constants'
import { STATION } from './layout'
import { basicVertex, busFragment, particleFragment, particleVertex } from './shaders'

const PARTICLE_COUNT = 1350

const FLOOR_MARKERS = [
  ['ST-00 · FLAGSHIP DIE', STATION.hero],
  ['ST-01 · METAL STACK', STATION.about],
  ['ST-02 · SILICON RING', STATION.work],
  ['ST-03 · LAB MATRIX', STATION.archive],
  ['ST-04 · CAREER BUS', STATION.experienceStart],
  ['ST-05 · RESEARCH CORE', STATION.research],
  ['ST-06 · 300MM WAFER', STATION.contact],
]

export default function Environment3D() {
  const { gl } = useThree()
  const particleMatRef = useRef()
  const railMatsRef = useRef([])

  const particleGeo = useMemo(() => {
    const rand = mulberry32(202612)
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    const sizes = new Float32Array(PARTICLE_COUNT)
    const seeds = new Float32Array(PARTICLE_COUNT)
    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      positions[i * 3] = (rand() - 0.5) * 24
      positions[i * 3 + 1] = (rand() - 0.45) * 12
      positions[i * 3 + 2] = 10 - rand() * 278
      sizes[i] = 0.6 + rand() * 1.9
      seeds[i] = rand()
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    return geo
  }, [])

  const particleUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
  }), [gl])

  const railUniformsA = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(COLORS.mint) },
    uSpeed: { value: 0.42 },
    uDensity: { value: 26 },
    uGlow: { value: 0.14 },
  }), [])

  const railUniformsB = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(COLORS.amber) },
    uSpeed: { value: 0.31 },
    uDensity: { value: 20 },
    uGlow: { value: 0.11 },
  }), [])

  const gridGeo = useMemo(() => {
    const pts = []
    for (let z = 12; z >= -268; z -= 4) {
      pts.push(-14, -3.55, z, 14, -3.55, z)
    }
    for (let x = -14; x <= 14; x += 2.8) {
      pts.push(x, -3.55, 12, x, -3.55, -268)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return geo
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (particleMatRef.current) particleMatRef.current.uniforms.uTime.value = t
    railMatsRef.current.forEach((mat) => {
      if (mat) mat.uniforms.uTime.value = t
    })
  })

  return (
    <>
      <color attach="background" args={[COLORS.bg]} />
      <fogExp2 attach="fog" args={[COLORS.bg, 0.021]} />

      <ambientLight intensity={0.45} color="#b8e2dc" />
      <directionalLight position={[6, 10, 8]} intensity={1.45} color="#fff5e4" />
      <directionalLight position={[-8, 4, -6]} intensity={0.85} color="#5ff5d2" />

      {/* Local procedural studio reflections (zero network requests) */}
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 4, 0, 0]}>
          <Lightformer intensity={2.6} rotation-x={Math.PI / 2} position={[0, 5, -4]} scale={[12, 12, 1]} color="#d7fff5" />
          <Lightformer intensity={1.9} rotation-y={Math.PI / 2} position={[-6, 2, 0]} scale={[14, 4, 1]} color="#5ff5d2" />
          <Lightformer intensity={2.2} rotation-y={-Math.PI / 2} position={[7, 1, 2]} scale={[14, 4, 1]} color="#ffc18c" />
          <Lightformer intensity={1.1} rotation-x={-Math.PI / 2} position={[0, -5, 0]} scale={[14, 14, 1]} color="#16353a" />
        </group>
      </Environment>

      {/* Silicon reticle grid floor */}
      <lineSegments geometry={gridGeo}>
        <lineBasicMaterial color="#112928" transparent opacity={0.38} />
      </lineSegments>

      {/* Longitudinal high-speed signal rails */}
      {[-4.2, -1.4, 1.4, 4.2].map((x, idx) => (
        <mesh key={x} position={[x, -3.53, -128]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
          <planeGeometry args={[280, 0.032]} />
          <shaderMaterial
            ref={(el) => { railMatsRef.current[idx] = el }}
            vertexShader={basicVertex}
            fragmentShader={busFragment}
            uniforms={idx % 2 === 0 ? railUniformsA : railUniformsB}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Floor coordinate markers */}
      {FLOOR_MARKERS.map(([text, z]) => (
        <Text
          key={text}
          font={FONT_MONO}
          position={[4.5, -3.48, z + 2.4]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.18}
          color="#2c5852"
          anchorX="right"
          letterSpacing={0.12}
        >
          {`${text} // Z:${z}m`}
        </Text>
      ))}

      {/* Floating data dust */}
      <points geometry={particleGeo} frustumCulled={false}>
        <shaderMaterial
          ref={particleMatRef}
          vertexShader={particleVertex}
          fragmentShader={particleFragment}
          uniforms={particleUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  )
}
