import { useEffect } from 'react'
import { profile, projects } from '../portfolio-data'
import { setInspectMode } from '../store'
import FigureArt from './FigureArt'
import { ArrowIcon, ExternalLink, OrbitIcon } from './Icons'

export default function CaseStudyView({
  project,
  lightboxFigure,
  onSelectFigure,
  onBack,
  onOpenProject,
}) {
  const currentIdx = projects.findIndex((p) => p.id === project.id)
  const nextProject = projects[(currentIdx + 1) % projects.length]
  const prevProject = projects[(currentIdx - 1 + projects.length) % projects.length]

  useEffect(() => {
    document.title = `${project.title} · 3D Silicon Case Study · Talha Alam`
    return () => {
      document.title = 'Talha Alam | 3D AI Hardware & VLSI Portfolio'
    }
  }, [project.title])

  useEffect(() => {
    if (!lightboxFigure) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onSelectFigure(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxFigure, onSelectFigure])

  return (
    <main className="spatial-dom case-dom">
      <div className="case-column">
        {/* CASE STUDY HERO PANEL */}
        <section className="hud-panel case-panel">
          <div className="case-topbar">
            <button type="button" className="case-back-btn" onClick={onBack}>
              ← Back to 3D Systems Ring
            </button>
            <button
              type="button"
              className="btn-3d btn-3d-ghost btn-3d-sm"
              onClick={() => setInspectMode(true)}
            >
              <OrbitIcon />
              <span>Orbit 3D Exhibit</span>
            </button>
          </div>

          <div className="proj-kicker">
            <span>EXHIBIT SYS-{project.index} · {project.kind}</span>
            <span className="proj-year">{project.year}</span>
          </div>

          <h1>{project.title}</h1>
          <p className="proj-deck">{project.deck}</p>

          <div className="case-hero-metric-banner">
            <div className="case-big-metric">
              <strong>{project.metric}</strong>
              <span>{project.metricLabel}</span>
            </div>
            <div className="tag-strip">
              {project.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>

          {project.highlights?.length ? (
            <ul className="proj-highlights">
              {project.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          ) : null}

          <div className="case-brief-grid">
            <div>
              <span className="eyebrow-mono">THE BRIEF</span>
              <p>{project.summary}</p>
            </div>
            <div>
              <span className="eyebrow-mono">MICROARCHITECTURE & FLOW</span>
              <p>{project.detail}</p>
            </div>
          </div>

          <div className="case-sec-metrics">
            {project.secondary.map(([val, lbl]) => (
              <div className="telemetry-cell" key={lbl}>
                <strong>{val}</strong>
                <span>{lbl}</span>
              </div>
            ))}
          </div>
        </section>

        {/* SCHEMATIC & PHYSICAL EVIDENCE */}
        <section className="hud-panel case-panel">
          <span className="eyebrow-mono">01 // ARCHITECTURE SCHEMATIC & GDSII EVIDENCE</span>
          <h2>
            From datapath <em>to physical proof.</em>
          </h2>

          <figure className="case-schematic-box">
            <div className="fig-header">
              <span>FIG. {project.index}A · CODE-NATIVE SYSTEM SCHEMATIC</span>
              <span>{project.visual.toUpperCase()}</span>
            </div>
            <FigureArt kind={project.visual} />
          </figure>

          {project.figureImages?.length ? (
            <div className="case-gallery-grid">
              {project.figureImages.map((fig, idx) => (
                <figure
                  className="case-img-card"
                  key={fig.src}
                  onClick={() => onSelectFigure(fig)}
                >
                  <div className="fig-header">
                    <span>FIG. {project.index}{String.fromCharCode(66 + idx)} · {fig.type || 'GDSII / KLAYOUT'}</span>
                    <span>CLICK TO ZOOM ⊕</span>
                  </div>
                  <img src={fig.src} alt={fig.alt} loading="lazy" />
                  <figcaption>{fig.caption}</figcaption>
                </figure>
              ))}
            </div>
          ) : null}

          <div className="scope-callout">
            <span className="eyebrow-mono">IMPLEMENTATION SCOPE NOTE</span>
            <p>{project.note}</p>
          </div>
        </section>

        {/* REAL WORKLOAD VALIDATION & RESULT TABLES */}
        {(project.workload || project.resultTables || project.physicalRecord) && (
          <section className="hud-panel case-panel">
            <span className="eyebrow-mono">02 // VERIFICATION, BENCHMARKS & PHYSICAL RECORD</span>
            <h2>
              Measured PPA <em>& signoff checkpoints.</em>
            </h2>

            {project.workload && (
              <div className="case-table-block">
                <h3>{project.workload.title}</h3>
                <p className="table-desc">{project.workload.detail}</p>
                <div className="silicon-table">
                  <div className="silicon-row silicon-head">
                    <span>Workload / Model</span>
                    <span>Configuration / Energy</span>
                    <span>Verification</span>
                  </div>
                  {project.workload.rows.map(([m, s, sim]) => (
                    <div className="silicon-row" key={m}>
                      <strong>{m}</strong>
                      <span>{s}</span>
                      <span className="pass-pill">{sim}</span>
                    </div>
                  ))}
                </div>
                <p className="table-footnote">{project.workload.footnote}</p>
              </div>
            )}

            {project.resultTables?.map((tbl) => (
              <div className="case-table-block" key={tbl.title}>
                <h3>{tbl.title}</h3>
                <div className="silicon-table">
                  <div
                    className="silicon-row silicon-head"
                    style={{ gridTemplateColumns: `repeat(${tbl.columns.length}, minmax(0, 1fr))` }}
                  >
                    {tbl.columns.map((c) => (
                      <span key={c}>{c}</span>
                    ))}
                  </div>
                  {tbl.rows.map((row) => (
                    <div
                      className="silicon-row"
                      key={row[0]}
                      style={{ gridTemplateColumns: `repeat(${tbl.columns.length}, minmax(0, 1fr))` }}
                    >
                      {row.map((cell, ci) => (ci === 0 ? <strong key={cell}>{cell}</strong> : <span key={cell}>{cell}</span>))}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {project.physicalRecord && (
              <div className="case-table-block">
                <h3>Physical Implementation Record</h3>
                <div className="phys-record-grid">
                  {project.physicalRecord.map(([lbl, val]) => (
                    <div className="phys-cell" key={lbl}>
                      <span>{lbl}</span>
                      <strong>{val}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* LINKS & NEXT SYSTEM NAVIGATION */}
        <section className="hud-panel case-panel">
          <div className="case-links-bar">
            {project.links.map((lnk) => (
              <ExternalLink key={lnk.href} className="btn-3d btn-3d-ghost" href={lnk.href}>
                {lnk.label}
              </ExternalLink>
            ))}
            <a
              className="btn-3d btn-3d-primary"
              href={`mailto:${profile.email}?subject=${encodeURIComponent(`Hardware discussion: ${project.title}`)}`}
            >
              <span>Discuss This Architecture</span>
              <ArrowIcon diagonal />
            </a>
          </div>

          <div className="case-switcher">
            <button type="button" className="switch-card" onClick={() => onOpenProject(prevProject.id)}>
              <span className="eyebrow-mono">← PREVIOUS SYSTEM ({prevProject.index})</span>
              <strong>{prevProject.title}</strong>
            </button>
            <button type="button" className="switch-card switch-card-next" onClick={() => onOpenProject(nextProject.id)}>
              <span className="eyebrow-mono">NEXT SYSTEM ({nextProject.index}) →</span>
              <strong>{nextProject.title}</strong>
            </button>
          </div>
        </section>
      </div>

      {/* FULL-RESOLUTION LIGHTBOX */}
      {lightboxFigure && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => onSelectFigure(null)}
        >
          <div className="lightbox-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-head">
              <span>{lightboxFigure.label || lightboxFigure.type || 'GDSII / Layout Evidence'}</span>
              <button type="button" onClick={() => onSelectFigure(null)}>
                Close [Esc] ✕
              </button>
            </div>
            <img src={lightboxFigure.src} alt={lightboxFigure.alt} />
            <p>{lightboxFigure.caption}</p>
          </div>
        </div>
      )}
    </main>
  )
}
