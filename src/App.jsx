import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/600.css'
import '@fontsource/space-grotesk/700.css'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { projects } from './portfolio-data'
import {
  measureSections,
  notifyStore,
  scrollState,
  scrollToSection,
  setInspectMode,
  subscribeStore,
  updateScroll,
} from './store'
import './styles.css'
import CaseStudyView from './ui/CaseStudyView'
import HomeSections from './ui/HomeSections'
import HudNav from './ui/HudNav'

const SceneCanvas = lazy(() => import('./three/SceneCanvas'))

function parseProjectFromHash(hash) {
  const match = hash.match(/^#\/projects\/([^/?]+)/)
  if (!match) return null
  return projects.find((p) => p.id === decodeURIComponent(match[1])) || null
}

export default function App() {
  const [hash, setHash] = useState(() => (typeof window === 'undefined' ? '' : window.location.hash))
  const [filter, setFilter] = useState('All')
  const [activeArchive, setActiveArchive] = useState(0)
  const [activePaper, setActivePaper] = useState(0)
  const [lightboxFigure, setLightboxFigure] = useState(null)
  const [inspect, setInspect] = useState(scrollState.inspect)

  const activeProject = useMemo(() => parseProjectFromHash(hash), [hash])

  const visibleProjects = useMemo(
    () => projects.filter((p) => filter === 'All' || p.categories.includes(filter)),
    [filter],
  )

  // Keep shared store synchronized with route mode
  useEffect(() => {
    scrollState.mode = activeProject ? 'project' : 'home'
    scrollState.project = activeProject
    notifyStore()
    const timer = window.setTimeout(() => {
      measureSections()
      updateScroll()
    }, 50)
    return () => window.clearTimeout(timer)
  }, [activeProject])

  useEffect(() => subscribeStore(() => setInspect(scrollState.inspect)), [])

  // Hash router, global scroll, resize & pointer tracking
  useEffect(() => {
    const onHashChange = () => {
      setLightboxFigure(null)
      setInspectMode(false)
      setHash(window.location.hash)
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
    const onPointerMove = (e) => {
      scrollState.pointer.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1
      scrollState.pointer.y = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1)
    }
    const onResize = () => measureSections()

    measureSections()
    updateScroll()

    const ro = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => measureSections())
      : null
    if (ro) ro.observe(document.body)

    window.addEventListener('hashchange', onHashChange)
    window.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => {
      if (ro) ro.disconnect()
      window.removeEventListener('hashchange', onHashChange)
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [])

  const handleOpenProject = useCallback((projectId) => {
    setInspectMode(false)
    window.location.hash = `#/projects/${encodeURIComponent(projectId)}`
  }, [])

  const handleExitProject = useCallback(() => {
    const returningId = activeProject?.id
    setInspectMode(false)
    window.location.hash = '#work'
    window.setTimeout(() => {
      measureSections()
      const idx = returningId ? visibleProjects.findIndex((p) => p.id === returningId) : -1
      const workSec = scrollState.sections.find((s) => s.id === 'work')
      if (workSec && idx >= 0) {
        const count = visibleProjects.length
        const frac = count <= 1 ? 0 : idx / (count - 1)
        const range = Math.max(1, workSec.height - scrollState.vh)
        scrollState.work = frac
        scrollState.workSmooth = frac
        window.scrollTo({ top: workSec.top + frac * range + 2, behavior: 'auto' })
        updateScroll()
      } else {
        scrollToSection('work')
      }
    }, 60)
  }, [activeProject, visibleProjects])

  const handleFilterChange = useCallback((nextFilter) => {
    setFilter(nextFilter)
    window.setTimeout(() => {
      measureSections()
      scrollToSection('work')
    }, 45)
  }, [])

  return (
    <div className={inspect ? 'app-shell is-inspecting' : 'app-shell'}>
      <Suspense fallback={<div className="canvas-stage" aria-hidden="true" />}>
        <SceneCanvas
          visibleProjects={visibleProjects}
          activeProject={activeProject}
          activeArchive={activeArchive}
          onSelectArchive={setActiveArchive}
          activePaper={activePaper}
          onSelectPaper={setActivePaper}
          onOpenProject={handleOpenProject}
          onSelectFigure={setLightboxFigure}
        />
      </Suspense>

      <HudNav isProjectPage={Boolean(activeProject)} onExitProject={handleExitProject} />

      {activeProject ? (
        <CaseStudyView
          project={activeProject}
          lightboxFigure={lightboxFigure}
          onSelectFigure={setLightboxFigure}
          onBack={handleExitProject}
          onOpenProject={handleOpenProject}
        />
      ) : (
        <HomeSections
          filter={filter}
          onFilterChange={handleFilterChange}
          visibleProjects={visibleProjects}
          activeArchive={activeArchive}
          onSelectArchive={setActiveArchive}
          activePaper={activePaper}
          onSelectPaper={setActivePaper}
          onOpenProject={handleOpenProject}
        />
      )}
    </div>
  )
}
