import * as THREE from 'three'
import { STATION } from '../store'

export { STATION }

export const WORK_RADIUS = 8.4
export const WORK_PIVOT = new THREE.Vector3(0.45, 0, STATION.work - WORK_RADIUS)

export const busCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(2.8, -0.9, STATION.experienceStart + 6),
  new THREE.Vector3(3.6, -0.4, STATION.experienceStart),
  new THREE.Vector3(2.2, -1.0, STATION.experienceStart - 6),
  new THREE.Vector3(3.5, -0.5, STATION.experienceStart - 12),
  new THREE.Vector3(2.3, -1.0, STATION.experienceStart - 18),
  new THREE.Vector3(3.4, -0.4, STATION.experienceStart - 24),
  new THREE.Vector3(2.5, -0.9, STATION.experienceStart - 30),
  new THREE.Vector3(3.2, -0.5, STATION.experienceStart - 36),
  new THREE.Vector3(2.7, -0.8, STATION.experienceStart - 42),
], false, 'catmullrom', 0.4)

const tmp = new THREE.Vector3()

// Each pose returns camera position (p) and look-at target (t) for local progress f ∈ [0, 1].
export const POSES = {
  top: (f, m) => m
    ? { p: [0, -1.6 + f * 0.5, 13.8 - f * 1.8], t: [0, -2.0, 0] }
    : { p: [-2.45, 0.42 + f * 0.45, 8.2 - f * 1.3], t: [-2.45, -0.05, 0] },
  about: (f, m) => m
    ? { p: [0, 1.5 - f * 0.4, STATION.about + 13.5 - f * 1.8], t: [0, -1.2, STATION.about] }
    : { p: [-2.85, 1.45 - f * 0.7, STATION.about + 9.6 - f * 1.1], t: [-2.85, -0.05, STATION.about] },
  work: (_f, m) => m
    ? { p: [0.45, -1.65, STATION.work + 15.2], t: [0.45, -1.45, STATION.work] }
    : { p: [-2.35, 0.2, STATION.work + 8.8], t: [-2.35, 0.04, STATION.work] },
  archive: (f, m) => m
    ? { p: [0, -1.3, STATION.archive + 14.5 - f * 3.5], t: [0, -1.5, STATION.archive - 2] }
    : { p: [-2.5, 0.55 - f * 0.6, STATION.archive + 10.5 - f * 3.5], t: [-2.5, -0.05, STATION.archive - 2] },
  experience: (f, m) => {
    const z = STATION.experienceStart + 7.5 - f * 37
    return m
      ? { p: [1.4, -0.6, z + 3.5], t: [2.8, -1.3, z - 8] }
      : { p: [-1.7, 1.25, z], t: [-0.9, -0.35, z - 9] }
  },
  research: (f, m) => m
    ? { p: [0, 0.8, STATION.research + 14.2 - f * 1.8], t: [0, -1.5, STATION.research] }
    : { p: [-2.8, 1.85 - f * 0.9, STATION.research + 9.6 - f * 1.3], t: [-2.8, -0.05, STATION.research] },
  contact: (f, m) => m
    ? { p: [0, -0.8, STATION.contact + 14.5 - f * 1.6], t: [0, -1.7, STATION.contact] }
    : { p: [-2.4, 1.3 - f * 0.45, STATION.contact + 9.4 - f * 1.2], t: [-2.4, -0.1, STATION.contact] },
  exhibit: (f, m) => m
    ? { p: [0, -1.3 - f * 0.8, STATION.exhibit + 14.2 + f * 2], t: [0, -1.6 - f * 0.8, STATION.exhibit] }
    : { p: [-2.7, 0.45 - f * 0.9, STATION.exhibit + 9.2 + f * 2.2], t: [-2.7, -0.1 - f * 0.6, STATION.exhibit] },
}

export function busPoint(t, target = tmp) {
  return busCurve.getPointAt(THREE.MathUtils.clamp(t, 0, 1), target)
}
