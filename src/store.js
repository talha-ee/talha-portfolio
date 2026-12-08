// A tiny mutable store shared between the DOM (scroll / pointer) and the WebGL scene.
// It is read every frame inside useFrame, so it intentionally avoids React state.

export const SECTION_IDS = ['top', 'about', 'work', 'archive', 'experience', 'research', 'contact']

export const STATION = {
  hero: 0,
  about: -26,
  work: -54,
  archive: -82,
  experienceStart: -104,
  experienceEnd: -140,
  research: -166,
  contact: -194,
  exhibit: -250,
}

export const SECTION_LABELS = {
  top: 'Intro',
  about: 'Stack',
  work: 'Systems',
  archive: 'Notebook',
  experience: 'Career',
  research: 'Research',
  contact: 'Wafer',
}

export const scrollState = {
  y: 0,
  vh: typeof window === 'undefined' ? 800 : window.innerHeight,
  sections: [], // { id, top, height }
  work: 0, // 0..1 progress through the pinned work carousel
  workSmooth: 0,
  workCount: 9,
  pointer: { x: 0, y: 0 },
  mode: 'home', // 'home' | 'project'
  project: null,
  inspect: false, // Free 3D OrbitControls mode
  activeSection: 'top',
  pageProgress: 0,
  reducedMotion: typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
}

const listeners = new Set()
export function subscribeStore(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export function notifyStore() {
  listeners.forEach((fn) => fn())
}

export function setInspectMode(value) {
  scrollState.inspect = Boolean(value)
  notifyStore()
}

export function measureSections() {
  if (typeof document === 'undefined') return
  const y = window.scrollY
  scrollState.vh = window.innerHeight
  scrollState.sections = SECTION_IDS.map((id) => {
    const el = document.getElementById(id)
    if (!el) return null
    const rect = el.getBoundingClientRect()
    return { id, top: rect.top + y, height: el.offsetHeight }
  }).filter(Boolean)
  updateScroll()
}

export function updateScroll() {
  if (typeof window === 'undefined') return
  const y = window.scrollY
  scrollState.y = y
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  scrollState.pageProgress = Math.min(1, Math.max(0, y / max))

  const work = scrollState.sections.find((s) => s.id === 'work')
  if (work) {
    const range = Math.max(1, work.height - scrollState.vh)
    scrollState.work = Math.min(1, Math.max(0, (y - work.top) / range))
  }

  if (scrollState.mode === 'home' && scrollState.sections.length) {
    const probe = y + scrollState.vh * 0.42
    let current = scrollState.sections[0].id
    for (const s of scrollState.sections) {
      if (probe >= s.top) current = s.id
    }
    if (current !== scrollState.activeSection) {
      scrollState.activeSection = current
      notifyStore()
    }
  }
}

export function scrollToSection(id) {
  const el = document.getElementById(id)
  if (!el) return
  if (scrollState.inspect) setInspectMode(false)
  const y = el.getBoundingClientRect().top + window.scrollY
  window.scrollTo({ top: y, behavior: 'smooth' })
}

export function scrollToWorkIndex(index, count = scrollState.workCount) {
  const work = scrollState.sections.find((s) => s.id === 'work')
  if (!work) return
  if (scrollState.inspect) setInspectMode(false)
  const range = Math.max(1, work.height - scrollState.vh)
  const target = work.top + (count <= 1 ? 0 : (index / (count - 1)) * range)
  window.scrollTo({ top: target + 2, behavior: 'smooth' })
}
