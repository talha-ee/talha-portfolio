import { RoundedBox, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { scrollState } from '../store'
import Chip from './Chip'
import { COLORS, FONT_DISPLAY, FONT_MONO } from './constants'
import { STATION } from './layout'
import { thumbFromSrc, useLazyTexture } from './textures'

function FigurePlate({ figure, index, total, onSelectFigure }) {
  const texUrl = thumbFromSrc(figure.src)
  const texture = useLazyTexture(texUrl, true)
  const ref = useRef()

  const spread = Math.min(0.46, 1.4 / Math.max(1, total))
  const offset = (index - (total - 1) / 2)
  const angle = offset * spread

  useFrame((state) => {
    if (ref.current) {
      ref.current.position.y = -2.25 + Math.sin(state.clock.elapsedTime * 0.8 + index) * 0.06
    }
  })

  return (
    <group
      ref={ref}
      position={[Math.sin(angle) * 3.1, -2.25, Math.cos(angle) * 1.4 - 1.4]}
      rotation={[0, -angle * 0.85, 0]}
      onClick={(e) => {
        e.stopPropagation()
        onSelectFigure?.(figure)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'zoom-in'
      }}
      onPointerOut={() => {
        document.body.style.cursor = ''
      }}
    >
      <RoundedBox args={[1.65, 1.15, 0.06]} radius={0.04} smoothness={3}>
        <meshStandardMaterial color="#0a1618" emissive={COLORS.mint} emissiveIntensity={0.28} metalness={0.6} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0.05, 0.034]}>
        <planeGeometry args={[1.5, 0.86]} />
        {texture ? (
          <meshBasicMaterial map={texture} toneMapped={false} />
        ) : (
          <meshStandardMaterial color="#0f2225" />
        )}
      </mesh>
      <Text
        font={FONT_MONO}
        position={[0, -0.46, 0.036]}
        fontSize={0.058}
        color={COLORS.mint}
        anchorX="center"
        letterSpacing={0.06}
      >
        {(figure.type || 'LAYOUT RECORD').slice(0, 24)}
      </Text>
    </group>
  )
}

export default function ExhibitStation({ project, onSelectFigure }) {
  const chipWrap = useRef()

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    if (chipWrap.current) {
      const px = scrollState.pointer.x * 0.16
      const py = scrollState.pointer.y * 0.12
      const rx = 0.62 - py + Math.sin(t * 0.45) * 0.05
      const ry = -0.45 + px + t * 0.12
      chipWrap.current.rotation.x = THREE.MathUtils.damp(chipWrap.current.rotation.x, rx, 5, dt)
      chipWrap.current.rotation.y = THREE.MathUtils.damp(chipWrap.current.rotation.y, ry, 5, dt)
    }
  })

  if (!project) return null

  const seed = Number(project.index) || 1
  const shortLabel = `SYS-${project.index} · ${project.title.split('—')[0].split(':')[0].split(',')[0].trim().slice(0, 14).toUpperCase()}`
  const subLabel = `${project.metric} · ${project.tags[0] || 'SILICON'}`.slice(0, 24).toUpperCase()
  const figures = project.figureImages || []

  return (
    <group position={[0.55, 0.15, STATION.exhibit]}>
      <pointLight position={[0, 2.4, 2.8]} intensity={3.0} distance={14} color={COLORS.mint} />
      <pointLight position={[2.4, -1.8, 2.0]} intensity={2.0} distance={12} color={COLORS.amber} />

      {/* Bespoke 3D packaged chip for this specific case study */}
      <group ref={chipWrap} position={[0, 0.25, 0]}>
        <Chip
          size={3.15}
          intensity={1.22}
          seed={seed}
          label={shortLabel}
          sublabel={subLabel}
        />
      </group>

      {/* Floating 3D metric halo */}
      <Text
        font={FONT_DISPLAY}
        position={[0, 2.05, -0.4]}
        fontSize={0.28}
        color={COLORS.amber}
        anchorX="center"
      >
        {project.metric}
      </Text>
      <Text
        font={FONT_MONO}
        position={[0, 1.76, -0.4]}
        fontSize={0.095}
        color="#8ec2b8"
        anchorX="center"
        letterSpacing={0.1}
      >
        {project.metricLabel.toUpperCase()}
      </Text>

      {/* Interactive 3D gallery arc of actual layout/verification figures */}
      {figures.slice(0, 5).map((fig, idx) => (
        <FigurePlate
          key={fig.src}
          figure={fig}
          index={idx}
          total={Math.min(5, figures.length)}
          onSelectFigure={onSelectFigure}
        />
      ))}
    </group>
  )
}
