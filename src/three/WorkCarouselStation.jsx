import { RoundedBox, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { scrollState, scrollToWorkIndex } from '../store'
import { COLORS, FONT_DISPLAY, FONT_MONO } from './constants'
import { STATION, WORK_PIVOT, WORK_RADIUS } from './layout'
import { makeBlueprintTexture, thumbUrl, useLazyTexture } from './textures'

function ProjectSlab({ project, index, count, onOpenProject }) {
  const groupRef = useRef()
  const tiltRef = useRef()
  const frameMat = useRef()
  const [hovered, setHovered] = useState(false)
  const [near, setNear] = useState(index < 3)

  const url = thumbUrl(project.cover)
  const loadedTexture = useLazyTexture(url, near)
  const fallbackTexture = useMemo(
    () => (!url ? makeBlueprintTexture(project) : null),
    [url, project],
  )
  const texture = loadedTexture || fallbackTexture

  const step = (Math.PI * 2) / Math.max(count, 4)

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const activeFloat = scrollState.workSmooth * Math.max(0, count - 1)
    const dist = index - activeFloat
    const absDist = Math.abs(dist)
    if (absDist < 2.6 && !near) setNear(true)

    const theta = dist * step
    if (groupRef.current) {
      groupRef.current.position.set(
        Math.sin(theta) * WORK_RADIUS,
        Math.sin(theta * 2) * -0.08,
        Math.cos(theta) * WORK_RADIUS,
      )
      groupRef.current.rotation.y = theta
      const s = THREE.MathUtils.lerp(1.0, 0.84, THREE.MathUtils.clamp(absDist * 0.5, 0, 1))
      groupRef.current.scale.setScalar(s)
    }

    if (tiltRef.current) {
      const isFront = absDist < 0.45
      const px = isFront ? scrollState.pointer.x * 0.1 : 0
      const py = isFront ? scrollState.pointer.y * 0.08 : 0
      const hoverLift = hovered ? 0.14 : 0
      tiltRef.current.rotation.y = THREE.MathUtils.damp(tiltRef.current.rotation.y, -0.14 + px, 6, dt)
      tiltRef.current.rotation.x = THREE.MathUtils.damp(tiltRef.current.rotation.x, -py * 0.7, 6, dt)
      tiltRef.current.position.z = THREE.MathUtils.damp(tiltRef.current.position.z, hoverLift, 7, dt)
    }

    if (frameMat.current) {
      const glow = absDist < 0.45 ? (hovered ? 1.5 : 0.85) : 0.18
      frameMat.current.emissiveIntensity = THREE.MathUtils.damp(frameMat.current.emissiveIntensity, glow, 6, dt)
    }
  })

  const shortTitle = project.title.length > 34 ? `${project.title.slice(0, 32)}…` : project.title

  return (
    <group ref={groupRef}>
      <group
        ref={tiltRef}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = ''
        }}
        onClick={(e) => {
          e.stopPropagation()
          const activeIdx = Math.round(scrollState.workSmooth * Math.max(0, count - 1))
          if (activeIdx === index) {
            onOpenProject?.(project.id)
          } else {
            scrollToWorkIndex(index, count)
          }
        }}
      >
        {/* Anodized silicon carrier body */}
        <RoundedBox args={[4.45, 3.22, 0.16]} radius={0.07} smoothness={4}>
          <meshPhysicalMaterial
            color="#091214"
            metalness={0.55}
            roughness={0.34}
            clearcoat={0.7}
            clearcoatRoughness={0.25}
          />
        </RoundedBox>

        {/* Emissive perimeter bezel */}
        <mesh position={[0, 0, -0.01]}>
          <boxGeometry args={[4.51, 3.28, 0.11]} />
          <meshStandardMaterial
            ref={frameMat}
            color="#0b1d1b"
            emissive={hovered ? COLORS.amber : COLORS.mint}
            emissiveIntensity={0.4}
            metalness={0.8}
            roughness={0.25}
          />
        </mesh>

        {/* Gold corner pins */}
        {[[-2.08, 1.46], [2.08, 1.46], [-2.08, -1.46], [2.08, -1.46]].map(([cx, cy]) => (
          <mesh key={`${cx}-${cy}`} position={[cx, cy, 0.085]}>
            <cylinderGeometry args={[0.035, 0.035, 0.03, 16]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color={COLORS.gold} metalness={1} roughness={0.22} />
          </mesh>
        ))}

        {/* GDSII / Architecture artwork viewport */}
        <mesh position={[0, 0.22, 0.086]}>
          <planeGeometry args={[4.08, 2.28]} />
          {texture ? (
            <meshBasicMaterial map={texture} toneMapped={false} />
          ) : (
            <meshStandardMaterial color="#0d1d20" roughness={0.6} />
          )}
        </mesh>

        {/* Top etched header on the 3D slab */}
        <Text
          font={FONT_MONO}
          position={[-2.02, 1.46, 0.09]}
          fontSize={0.095}
          color={COLORS.mint}
          anchorX="left"
          anchorY="middle"
          letterSpacing={0.1}
        >
          {`SYS-${project.index} // ${project.kind.toUpperCase()}`}
        </Text>
        <Text
          font={FONT_MONO}
          position={[2.02, 1.46, 0.09]}
          fontSize={0.088}
          color={hovered ? COLORS.amber : '#6f9c94'}
          anchorX="right"
          anchorY="middle"
          letterSpacing={0.08}
        >
          {hovered ? 'CLICK TO INSPECT CASE ↗' : project.year}
        </Text>

        {/* Bottom 3D title & primary PPA metric readout */}
        <Text
          font={FONT_DISPLAY}
          position={[-2.02, -1.14, 0.09]}
          fontSize={0.155}
          color="#ebf8f5"
          anchorX="left"
          anchorY="middle"
        >
          {shortTitle}
        </Text>
        <Text
          font={FONT_MONO}
          position={[-2.02, -1.36, 0.09]}
          fontSize={0.082}
          color="#79a59d"
          anchorX="left"
          anchorY="middle"
          letterSpacing={0.05}
        >
          {project.tags.slice(0, 2).join(' · ').slice(0, 28)}
        </Text>
        <Text
          font={FONT_DISPLAY}
          position={[2.02, -1.18, 0.09]}
          fontSize={0.21}
          color={COLORS.amber}
          anchorX="right"
          anchorY="middle"
        >
          {project.metric}
        </Text>
        <Text
          font={FONT_MONO}
          position={[2.02, -1.38, 0.09]}
          fontSize={0.072}
          color="#8dbab1"
          anchorX="right"
          anchorY="middle"
          letterSpacing={0.04}
        >
          {project.metricLabel.slice(0, 26)}
        </Text>
      </group>
    </group>
  )
}

export default function WorkCarouselStation({ projects, onOpenProject }) {
  const ringRef = useRef()

  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.z = state.clock.elapsedTime * 0.06
    }
  })

  return (
    <group>
      <pointLight position={[0.5, 2.4, STATION.work + 3]} intensity={2.4} distance={14} color={COLORS.mint} />
      <pointLight position={[2.8, -1.6, STATION.work + 2]} intensity={1.7} distance={12} color={COLORS.amber} />

      {/* Pedestal ring under the active silicon slab */}
      <mesh position={[0.45, -2.05, STATION.work]} rotation-x={-Math.PI / 2} ref={ringRef}>
        <ringGeometry args={[2.3, 2.34, 64]} />
        <meshBasicMaterial color={COLORS.mint} transparent opacity={0.32} side={THREE.DoubleSide} />
      </mesh>

      <group position={[WORK_PIVOT.x, WORK_PIVOT.y, WORK_PIVOT.z]}>
        {projects.map((project, index) => (
          <ProjectSlab
            key={project.id}
            project={project}
            index={index}
            count={projects.length}
            onOpenProject={onOpenProject}
          />
        ))}
      </group>
    </group>
  )
}
