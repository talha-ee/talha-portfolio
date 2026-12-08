import { useEffect, useState } from 'react'
import { profile } from '../portfolio-data'
import {
  SECTION_IDS,
  SECTION_LABELS,
  STATION,
  scrollState,
  scrollToSection,
  setInspectMode,
  subscribeStore,
} from '../store'
import { ExternalLink, OrbitIcon } from './Icons'

const STATION_Z = {
  top: STATION.hero,
  about: STATION.about,
  work: STATION.work,
  archive: STATION.archive,
  experience: STATION.experienceStart,
  research: STATION.research,
  contact: STATION.contact,
}

export default function HudNav({ isProjectPage, onExitProject }) {
  const [active, setActive] = useState(scrollState.activeSection)
  const [inspect, setInspect] = useState(scrollState.inspect)
  const [progress, setProgress] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const unsub = subscribeStore(() => {
      setActive(scrollState.activeSection)
      setInspect(scrollState.inspect)
    })
    const onScroll = () => setProgress(scrollState.pageProgress)
    const onKey = (e) => {
      if (e.key === 'Escape' && scrollState.inspect) setInspectMode(false)
      if ((e.key === 'o' || e.key === 'O') && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        setInspectMode(!scrollState.inspect)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      unsub()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const currentZ = isProjectPage ? STATION.exhibit : (STATION_Z[active] ?? 0)

  return (
    <>
      <header className="hud-header">
        <div className="hud-header-inner">
          <a
            className="hud-brand"
            href="#top"
            onClick={(e) => {
              if (isProjectPage) {
                e.preventDefault()
                onExitProject?.()
              } else {
                e.preventDefault()
                scrollToSection('top')
              }
            }}
          >
            <span className="brand-die" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className="brand-text">
              <strong>talha alam</strong>
              <small>3D SILICON LAB</small>
            </span>
          </a>

          {!isProjectPage ? (
            <nav className={menuOpen ? 'hud-nav is-open' : 'hud-nav'} aria-label="3D stations">
              {SECTION_IDS.map((id, idx) => (
                <button
                  key={id}
                  type="button"
                  className={active === id ? 'hud-nav-btn is-active' : 'hud-nav-btn'}
                  onClick={() => {
                    setMenuOpen(false)
                    scrollToSection(id)
                  }}
                >
                  <span className="nav-idx">0{idx}</span>
                  <span>{SECTION_LABELS[id]}</span>
                </button>
              ))}
            </nav>
          ) : (
            <div className="hud-case-crumb">
              <button type="button" className="hud-nav-btn is-active" onClick={onExitProject}>
                ← Return to 3D Silicon Ring
              </button>
            </div>
          )}

          <div className="hud-actions">
            <button
              type="button"
              className={inspect ? 'orbit-toggle is-active' : 'orbit-toggle'}
              onClick={() => setInspectMode(!inspect)}
              title="Toggle 360° 3D Orbit Inspector (Shortcut: O)"
            >
              <OrbitIcon />
              <span>{inspect ? 'Exit 3D Orbit' : 'Orbit 3D'}</span>
            </button>
            <a className="hud-link-pill hide-sm" href="./Talha-Alam-Resume.pdf?v=20261208" download="Talha-Alam-CV.pdf">
              CV
            </a>
            <ExternalLink className="hud-link-pill hide-md" href={profile.links.github}>
              GitHub
            </ExternalLink>
            {!isProjectPage && (
              <button
                type="button"
                className="hud-menu-toggle"
                aria-label="Toggle navigation"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                {menuOpen ? '✕' : '☰'}
              </button>
            )}
          </div>
        </div>
        <div className="hud-progress-track" aria-hidden="true">
          <div className="hud-progress-bar" style={{ transform: `scaleX(${progress})` }} />
        </div>
      </header>

      {/* Right-side Z-depth telemetry rail */}
      <aside className="hud-depth-rail" aria-hidden="true">
        <span className="depth-readout">{`Z ${currentZ.toString().padStart(4, ' ')}m`}</span>
        {!isProjectPage && (
          <div className="depth-dots">
            {SECTION_IDS.map((id, idx) => (
              <button
                key={id}
                type="button"
                className={active === id ? 'depth-dot is-active' : 'depth-dot'}
                title={`Jump to 0${idx} ${SECTION_LABELS[id]}`}
                onClick={() => scrollToSection(id)}
              />
            ))}
          </div>
        )}
        <span className="depth-mode">{inspect ? 'ORBIT' : 'FLIGHT'}</span>
      </aside>

      {/* Floating banner when 360° 3D Orbit Inspector is active */}
      {inspect && (
        <div className="inspect-banner" role="status">
          <div className="inspect-banner-dot" />
          <span>
            <strong>360° 3D Silicon Inspector</strong> · Drag to rotate · Scroll to zoom · Right-drag to pan
          </span>
          <button type="button" onClick={() => setInspectMode(false)}>
            Resume Flight [Esc]
          </button>
        </div>
      )}
    </>
  )
}
