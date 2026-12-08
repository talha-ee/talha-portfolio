import { Line, RoundedBox, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { archiveProjects } from '../portfolio-data'
import { COLORS, FONT_DISPLAY, FONT_MONO } from './constants'
import { STATION } from './layout'

export default function ArchiveMatrixStation({ activeArchive, onSelectArchive }) {
  const clusterRef = useRef()
  const coreRef = useRef()

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    if (coreRef.current) {
      coreRef.current.rotation.x = t * 0.35
      coreRef.current.rotation.y = t * 0.48
    }
    if (clusterRef.current) {
      const targetY = -0.25 + Math.sin(t * 0.25) * 0.14
      clusterRef.current.rotation.y = THREE.MathUtils.damp(clusterRef.current.rotation.y, targetY, 4, dt)
    }
  })

  return (
    <group position={[0.6, 0.05, STATION.archive]}>
      <pointLight position={[0, 1.6, 2.5]} intensity={2.2} distance={11} color={COLORS.mint} />

      <group ref={clusterRef}>
        {/* Central glowing research crystal */}
        <mesh ref={coreRef}>
          <octahedronGeometry args={[0.58, 0]} />
          <meshStandardMaterial
            color="#0c2623"
            emissive={COLORS.mint}
            emissiveIntensity={0.9}
            wireframe
          />
        </mesh>

        {/* 8 Orbiting lab notebook silicon modules */}
        {archiveProjects.map((item, index) => {
          const angle = (index / archiveProjects.length) * Math.PI * 2 - Math.PI * 0.35
          const radius = 2.35
          const x = Math.cos(angle) * radius
          const y = Math.sin(angle) * 1.48
          const z = Math.sin(angle * 2) * 0.65
          const isSelected = activeArchive === index
          const accent = index % 2 === 0 ? COLORS.mint : COLORS.amber

          return (
            <group key={item.title} position={[x, y, z]}>
              <Line
                points={[[0, 0, 0], [-x * 0.72, -y * 0.72, -z * 0.72]]}
                color={isSelected ? COLORS.amber : '#1f544c'}
                lineWidth={1}
                transparent
                opacity={isSelected ? 0.85 : 0.35}
              />
              <group
                scale={isSelected ? 1.14 : 1}
                onPointerOver={(e) => {
                  e.stopPropagation()
                  onSelectArchive?.(index)
                  document.body.style.cursor = 'pointer'
                }}
                onPointerOut={() => {
                  document.body.style.cursor = ''
                }}
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectArchive?.(index)
                }}
              >
                <RoundedBox args={[1.56, 0.66, 0.1]} radius={0.04} smoothness={3}>
                  <meshStandardMaterial
                    color="#091517"
                    emissive={isSelected ? accent : '#0b2220'}
                    emissiveIntensity={isSelected ? 0.75 : 0.25}
                    metalness={0.6}
                    roughness={0.32}
                  />
                </RoundedBox>
                <Text
                  font={FONT_MONO}
                  position={[-0.68, 0.16, 0.06]}
                  fontSize={0.072}
                  color={accent}
                  anchorX="left"
                  letterSpacing={0.08}
                >
                  {`${item.year} · ${item.tags[0]}`}
                </Text>
                <Text
                  font={FONT_DISPLAY}
                  position={[-0.68, -0.06, 0.06]}
                  fontSize={0.095}
                  color="#eaf7f4"
                  anchorX="left"
                  maxWidth={1.36}
                >
                  {item.title.length > 26 ? `${item.title.slice(0, 24)}…` : item.title}
                </Text>
              </group>
            </group>
          )
        })}
      </group>
    </group>
  )
}
