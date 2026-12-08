import { RoundedBox, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { publications, talks } from '../portfolio-data'
import { COLORS, FONT_DISPLAY, FONT_MONO } from './constants'
import { STATION } from './layout'

export default function ResearchMonolithStation({ activePaper, onSelectPaper }) {
  const ringRef = useRef()
  const coreRef = useRef()

  const items = useMemo(() => [
    ...talks.map((t, i) => ({
      tag: i === 0 ? 'TOKYO PODIUM · 2026' : 'LONDON POSTER · 2026',
      title: t.title,
      venue: t.detail.split('·')[0].trim(),
      href: t.href,
      isTalk: true,
    })),
    ...publications.map((p) => ({
      tag: `${p.year} · ${p.venue.split('·')[0].trim().slice(0, 22).toUpperCase()}`,
      title: p.title,
      venue: p.type,
      href: p.href,
      isTalk: false,
    })),
  ], [])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    if (ringRef.current) {
      ringRef.current.rotation.y += Math.min(delta, 0.05) * 0.14
    }
    if (coreRef.current) {
      coreRef.current.rotation.y = -t * 0.25
      coreRef.current.rotation.z = Math.sin(t * 0.4) * 0.15
    }
  })

  return (
    <group position={[0.55, 0.05, STATION.research]}>
      <pointLight position={[0, 2.2, 2.2]} intensity={2.4} distance={11} color={COLORS.mint} />
      <pointLight position={[2, -1.5, 1.5]} intensity={1.7} distance={9} color={COLORS.amber} />

      {/* Central tensor icosahedron */}
      <group ref={coreRef}>
        <mesh>
          <icosahedronGeometry args={[0.78, 1]} />
          <meshStandardMaterial color="#0b2421" emissive={COLORS.mint} emissiveIntensity={0.65} wireframe />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.46, 0]} />
          <meshPhysicalMaterial color="#102e2a" emissive={COLORS.amber} emissiveIntensity={0.45} roughness={0.2} metalness={0.7} />
        </mesh>
      </group>

      {/* Orbiting 3D inscribed publication monoliths */}
      <group ref={ringRef}>
        {items.map((item, idx) => {
          const theta = (idx / items.length) * Math.PI * 2
          const r = 2.65
          const x = Math.sin(theta) * r
          const z = Math.cos(theta) * r
          const y = Math.sin(theta * 2) * 0.28
          const selected = activePaper === idx
          const accent = item.isTalk ? COLORS.amber : COLORS.mint

          return (
            <group
              key={item.title}
              position={[x, y, z]}
              rotation={[0, theta, 0]}
              scale={selected ? 1.12 : 1}
              onPointerOver={(e) => {
                e.stopPropagation()
                onSelectPaper?.(idx)
                document.body.style.cursor = 'pointer'
              }}
              onPointerOut={() => {
                document.body.style.cursor = ''
              }}
              onClick={(e) => {
                e.stopPropagation()
                onSelectPaper?.(idx)
                if (item.href) window.open(item.href, '_blank', 'noopener,noreferrer')
              }}
            >
              <RoundedBox args={[1.65, 1.05, 0.08]} radius={0.04} smoothness={3}>
                <meshPhysicalMaterial
                  color="#081316"
                  emissive={selected ? accent : '#0a201e'}
                  emissiveIntensity={selected ? 0.65 : 0.24}
                  metalness={0.55}
                  roughness={0.28}
                  clearcoat={0.7}
                />
              </RoundedBox>
              <Text
                font={FONT_MONO}
                position={[-0.72, 0.36, 0.05]}
                fontSize={0.064}
                color={accent}
                anchorX="left"
                letterSpacing={0.06}
              >
                {item.tag}
              </Text>
              <Text
                font={FONT_DISPLAY}
                position={[-0.72, 0.04, 0.05]}
                fontSize={0.088}
                color="#edf9f6"
                anchorX="left"
                anchorY="middle"
                maxWidth={1.44}
              >
                {item.title.length > 56 ? `${item.title.slice(0, 54)}…` : item.title}
              </Text>
              <Text
                font={FONT_MONO}
                position={[-0.72, -0.36, 0.05]}
                fontSize={0.062}
                color="#7aa9a0"
                anchorX="left"
              >
                {item.venue}
              </Text>
            </group>
          )
        })}
      </group>
    </group>
  )
}
