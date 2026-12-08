import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { scrollState, subscribeStore } from '../store'
import { POSES, STATION } from './layout'

const STATION_ORBIT_TARGET = {
  top: [0.35, 0.05, STATION.hero],
  about: [0.45, -0.05, STATION.about],
  work: [0.45, 0.0, STATION.work],
  archive: [0.55, 0.0, STATION.archive],
  experience: [2.8, -0.6, (STATION.experienceStart + STATION.experienceEnd) * 0.5],
  research: [0.5, 0.05, STATION.research],
  contact: [0.55, 0.0, STATION.contact],
}

function smoothstep(t) {
  const c = THREE.MathUtils.clamp(t, 0, 1)
  return c * c * (3 - 2 * c)
}

function computeFlightPose(isMobile) {
  if (scrollState.mode === 'project') {
    return POSES.exhibit(scrollState.pageProgress, isMobile)
  }

  const secs = scrollState.sections
  const vh = Math.max(1, scrollState.vh)
  const y = scrollState.y

  if (!secs.length) return POSES.top(0, isMobile)

  // Build smooth scroll keyframes (entry & exit per section)
  const keys = []
  for (const sec of secs) {
    const fn = POSES[sec.id] || POSES.top
    keys.push({ y: sec.top, pose: fn(0, isMobile), linear: false })
    if (sec.height > vh * 1.18) {
      keys.push({
        y: sec.top + (sec.height - vh),
        pose: fn(1, isMobile),
        linear: sec.id === 'experience' || sec.id === 'work',
      })
    } else {
      keys.push({
        y: sec.top + sec.height * 0.35,
        pose: fn(0.55, isMobile),
        linear: false,
      })
    }
  }

  if (y <= keys[0].y) return keys[0].pose
  const last = keys[keys.length - 1]
  if (y >= last.y) return last.pose

  for (let i = 0; i < keys.length - 1; i += 1) {
    const a = keys[i]
    const b = keys[i + 1]
    if (y >= a.y && y <= b.y) {
      const raw = (y - a.y) / Math.max(1, b.y - a.y)
      const u = b.linear ? THREE.MathUtils.clamp(raw, 0, 1) : smoothstep(raw)
      return {
        p: [
          THREE.MathUtils.lerp(a.pose.p[0], b.pose.p[0], u),
          THREE.MathUtils.lerp(a.pose.p[1], b.pose.p[1], u),
          THREE.MathUtils.lerp(a.pose.p[2], b.pose.p[2], u),
        ],
        t: [
          THREE.MathUtils.lerp(a.pose.t[0], b.pose.t[0], u),
          THREE.MathUtils.lerp(a.pose.t[1], b.pose.t[1], u),
          THREE.MathUtils.lerp(a.pose.t[2], b.pose.t[2], u),
        ],
      }
    }
  }
  return POSES.top(0, isMobile)
}

export default function CameraRig() {
  const { size } = useThree()
  const [inspect, setInspect] = useState(scrollState.inspect)
  const orbitRef = useRef()
  const cameraRef = useRef()
  const lookTarget = useRef(new THREE.Vector3(-2.45, -0.05, 0))
  const desiredPos = useRef(new THREE.Vector3(-2.45, 0.42, 8.2))
  const desiredTarget = useRef(new THREE.Vector3(-2.45, -0.05, 0))
  const initialized = useRef(false)
  const lastMode = useRef(scrollState.mode)

  useEffect(() => subscribeStore(() => {
    setInspect(scrollState.inspect)
  }), [])

  useEffect(() => {
    if (inspect && orbitRef.current && cameraRef.current) {
      const targetCoords = scrollState.mode === 'project'
        ? [0.45, 0, STATION.exhibit]
        : (STATION_ORBIT_TARGET[scrollState.activeSection] || STATION_ORBIT_TARGET.top)
      orbitRef.current.target.set(targetCoords[0], targetCoords[1], targetCoords[2])
      cameraRef.current.position.set(targetCoords[0] + 2.4, targetCoords[1] + 2.2, targetCoords[2] + 6.8)
      orbitRef.current.update()
    }
  }, [inspect])

  useFrame((state, delta) => {
    cameraRef.current = state.camera
    const cam = state.camera
    const dt = Math.min(delta, 0.05)
    if (lastMode.current !== scrollState.mode) {
      lastMode.current = scrollState.mode
      initialized.current = false
    }
    scrollState.workSmooth = THREE.MathUtils.damp(scrollState.workSmooth, scrollState.work, 7.5, dt)

    if (scrollState.inspect) return

    const isMobile = size.width < 900
    const pose = computeFlightPose(isMobile)
    const px = scrollState.reducedMotion ? 0 : scrollState.pointer.x
    const py = scrollState.reducedMotion ? 0 : scrollState.pointer.y
    const t = state.clock.elapsedTime
    const breatheX = scrollState.reducedMotion ? 0 : Math.sin(t * 0.45) * 0.045
    const breatheY = scrollState.reducedMotion ? 0 : Math.cos(t * 0.38) * 0.035

    desiredPos.current.set(
      pose.p[0] + px * 0.36 + breatheX,
      pose.p[1] + py * 0.24 + breatheY,
      pose.p[2],
    )
    desiredTarget.current.set(
      pose.t[0] + px * 0.14,
      pose.t[1] + py * 0.1,
      pose.t[2],
    )

    if (!initialized.current) {
      cam.position.copy(desiredPos.current)
      lookTarget.current.copy(desiredTarget.current)
      initialized.current = true
    } else {
      const lambda = 6.2
      cam.position.x = THREE.MathUtils.damp(cam.position.x, desiredPos.current.x, lambda, dt)
      cam.position.y = THREE.MathUtils.damp(cam.position.y, desiredPos.current.y, lambda, dt)
      cam.position.z = THREE.MathUtils.damp(cam.position.z, desiredPos.current.z, lambda, dt)

      lookTarget.current.x = THREE.MathUtils.damp(lookTarget.current.x, desiredTarget.current.x, lambda + 1.5, dt)
      lookTarget.current.y = THREE.MathUtils.damp(lookTarget.current.y, desiredTarget.current.y, lambda + 1.5, dt)
      lookTarget.current.z = THREE.MathUtils.damp(lookTarget.current.z, desiredTarget.current.z, lambda + 1.5, dt)
    }

    cam.lookAt(lookTarget.current)
  })

  return inspect ? (
    <OrbitControls
      ref={orbitRef}
      enableDamping
      dampingFactor={0.07}
      minDistance={2.2}
      maxDistance={18}
      makeDefault
    />
  ) : null
}
