import { useEffect, useState } from 'react'
import {
  archiveProjects,
  capabilities,
  experience,
  profile,
  projects,
  proofPoints,
  publications,
  references,
  skillGroups,
  talks,
} from '../portfolio-data'
import {
  measureSections,
  scrollState,
  scrollToSection,
  scrollToWorkIndex,
  setInspectMode,
} from '../store'
import { ArrowIcon, ExternalLink, OrbitIcon } from './Icons'

function StationBadge({ code, title }) {
  return (
    <div className="station-badge">
      <span className="station-code">{code}</span>
      <span className="station-divider" />
      <span>{title}</span>
    </div>
  )
}

export default function HomeSections({
  filter,
  onFilterChange,
  visibleProjects,
  activeArchive,
  onSelectArchive,
  activePaper,
  onSelectPaper,
  onOpenProject,
}) {
  const [activeWorkIdx, setActiveWorkIdx] = useState(0)
  const [showRefs, setShowRefs] = useState(false)

  useEffect(() => {
    let raf = 0
    const sync = () => {
      const count = Math.max(1, visibleProjects.length)
      const next = Math.min(count - 1, Math.max(0, Math.round(scrollState.work * (count - 1))))
      setActiveWorkIdx((prev) => (prev === next ? prev : next))
      raf = 0
    }
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(sync)
    }
    sync()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [visibleProjects.length])

  useEffect(() => {
    scrollState.workCount = visibleProjects.length
    const timer = window.setTimeout(() => measureSections(), 40)
    return () => window.clearTimeout(timer)
  }, [visibleProjects.length, showRefs])

  const currentProject = visibleProjects[Math.min(activeWorkIdx, visibleProjects.length - 1)] || visibleProjects[0]
  const filters = ['All', 'AI', 'ASIC', 'FPGA', 'Research']
  const workTrackVh = Math.max(210, visibleProjects.length * 56)

  return (
    <main className="spatial-dom">
      {/* STATION 00 — HERO / FLAGSHIP DIE */}
      <section className="station station-hero" id="top">
        <div className="hud-panel hud-panel-hero">
          <div className="status-chip">
            <span className="pulse-dot" />
            <span>KPK, Pakistan · Open to Chip Architecture & Research</span>
          </div>

          <div className="role-pills">
            {profile.roles.map((r) => (
              <span key={r}>{r}</span>
            ))}
          </div>

          <h1>{profile.headline}</h1>
          <p className="hero-lead">{profile.subhead}</p>

          <div className="cta-row">
            <button
              type="button"
              className="btn-3d btn-3d-primary"
              onClick={() => scrollToSection('work')}
            >
              <span>Explore 3D Systems</span>
              <ArrowIcon />
            </button>
            <button
              type="button"
              className="btn-3d btn-3d-ghost"
              onClick={() => setInspectMode(true)}
            >
              <OrbitIcon />
              <span>Inspect 3D Die</span>
            </button>
            <a className="btn-3d btn-3d-ghost" href="./Talha-Alam-Resume.pdf?v=20261208" download="Talha-Alam-CV.pdf">
              <span>Download CV</span>
              <ArrowIcon diagonal />
            </a>
          </div>

          <div className="telemetry-grid">
            {proofPoints.map((pt) => (
              <div className="telemetry-cell" key={pt.label}>
                <strong>
                  {pt.value}
                  {pt.unit ? <small> {pt.unit}</small> : null}
                </strong>
                <span>{pt.label}</span>
              </div>
            ))}
          </div>

          <div className="interaction-hint">
            <span>◈ Grab & spin the 3D NERV-V package on the right — or scroll to fly through the silicon</span>
          </div>
        </div>
      </section>

      {/* STATION 01 — EXPLODED RTL-TO-GDSII STACK & CAPABILITIES */}
      <section className="station station-about" id="about">
        <div className="hud-panel hud-panel-wide">
          <StationBadge code="ST-01 // Z:-26m" title="Architecture to Physical Signoff" />
          <h2>
            Make the system legible <em>from model to metal.</em>
          </h2>
          <p className="panel-summary">{profile.summary}</p>

          <div className="edu-banner">
            <div>
              <span className="eyebrow-mono">EDUCATION · {profile.schoolYears}</span>
              <strong>{profile.degree}</strong>
              <p>{profile.school} · {profile.cgpa}</p>
            </div>
            <div className="edu-thesis">
              <span className="eyebrow-mono">THESIS · {profile.thesisPeriod}</span>
              <p>{profile.thesis}</p>
            </div>
          </div>

          <div className="cap-grid">
            {capabilities.map((cap, i) => (
              <article className="cap-card" key={cap.title}>
                <span className="cap-idx">0{i + 1}</span>
                <h3>{cap.title}</h3>
                <p>{cap.description}</p>
                <small>{cap.stack}</small>
              </article>
            ))}
          </div>

          <div className="skill-matrix">
            {skillGroups.map((grp) => (
              <div className="skill-row" key={grp.title}>
                <span className="skill-group-name">{grp.title}</span>
                <div className="skill-chips">
                  {grp.items.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <p className="panel-micro-tip">
            Tip: Hover or click any of the 6 glowing metal plates in the 3D stack to isolate its EDA layer.
          </p>
        </div>
      </section>

      {/* STATION 02 — PINNED 11-PROJECT 3D SILICON RING CAROUSEL */}
      <section
        className="station-work-track"
        id="work"
        style={{ height: `${workTrackVh}vh` }}
      >
        <div className="work-sticky-frame">
          <div className="hud-panel hud-panel-work">
            <div className="work-panel-top">
              <StationBadge code="ST-02 // Z:-54m" title="3D Silicon Systems Ring" />
              <span className="work-counter">
                {String(activeWorkIdx + 1).padStart(2, '0')} / {String(visibleProjects.length).padStart(2, '0')}
              </span>
            </div>

            {/* Category filter pills */}
            <div className="filter-bar" role="tablist" aria-label="Filter hardware systems">
              {filters.map((f) => (
                <button
                  key={f}
                  type="button"
                  className={filter === f ? 'filter-chip is-active' : 'filter-chip'}
                  onClick={() => onFilterChange(f)}
                >
                  {f === 'All' ? `All (${projects.length})` : f}
                </button>
              ))}
            </div>

            {currentProject && (
              <article className="active-project-body" key={currentProject.id}>
                <div className="proj-kicker">
                  <span>SYS-{currentProject.index} · {currentProject.kind}</span>
                  <span className="proj-year">{currentProject.year}</span>
                </div>

                <h3>{currentProject.title}</h3>
                <p className="proj-deck">{currentProject.deck}</p>
                <p className="proj-summary">{currentProject.summary}</p>

                {currentProject.highlights?.length ? (
                  <ul className="proj-highlights">
                    {currentProject.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                ) : null}

                <div className="proj-metric-box">
                  <div className="proj-primary-metric">
                    <strong>{currentProject.metric}</strong>
                    <span>{currentProject.metricLabel}</span>
                  </div>
                  <div className="proj-mini-stats">
                    {currentProject.secondary.slice(0, 2).map(([val, lbl]) => (
                      <div key={lbl}>
                        <strong>{val}</strong>
                        <span>{lbl}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="tag-strip">
                  {currentProject.tags.slice(0, 7).map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                  {currentProject.tags.length > 7 && (
                    <span>+{currentProject.tags.length - 7} more</span>
                  )}
                </div>

                <div className="work-controls">
                  <button
                    type="button"
                    className="btn-3d btn-3d-primary"
                    onClick={() => onOpenProject(currentProject.id)}
                  >
                    <span>Open 3D Case Study</span>
                    <ArrowIcon />
                  </button>

                  <div className="carousel-steppers">
                    <button
                      type="button"
                      className="stepper-btn"
                      disabled={activeWorkIdx <= 0}
                      aria-label="Previous system"
                      onClick={() => scrollToWorkIndex(Math.max(0, activeWorkIdx - 1), visibleProjects.length)}
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      className="stepper-btn"
                      disabled={activeWorkIdx >= visibleProjects.length - 1}
                      aria-label="Next system"
                      onClick={() => scrollToWorkIndex(Math.min(visibleProjects.length - 1, activeWorkIdx + 1), visibleProjects.length)}
                    >
                      →
                    </button>
                  </div>
                </div>
              </article>
            )}

            {/* Quick scrubber dots */}
            <div className="scrubber-dots" aria-label="Jump to project">
              {visibleProjects.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  className={i === activeWorkIdx ? 'scrub-dot is-active' : 'scrub-dot'}
                  title={`${p.index} · ${p.title}`}
                  onClick={() => scrollToWorkIndex(i, visibleProjects.length)}
                >
                  <span>{p.index}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* STATION 03 — 3D LAB NOTEBOOK MATRIX */}
      <section className="station station-archive" id="archive">
        <div className="hud-panel hud-panel-wide">
          <StationBadge code="ST-03 // Z:-82m" title="Earlier & Exploratory Lab Notebook" />
          <h2>
            The rest of the <em>silicon notebook.</em>
          </h2>
          <p className="panel-summary">
            Explorations across sparsity-aware SAR acceleration, 1 nm TCAD device simulation, RISC-V prefetching, battery-free NFC sensing, and CubeSat/CanSat avionics. Select any entry or click its orbiting 3D module.
          </p>

          <div className="archive-grid">
            {archiveProjects.map((item, idx) => (
              <article
                key={item.title}
                className={activeArchive === idx ? 'archive-card is-active' : 'archive-card'}
                onMouseEnter={() => onSelectArchive(idx)}
                onClick={() => onSelectArchive(idx)}
              >
                <div className="archive-card-top">
                  <span className="archive-yr">{item.year}</span>
                  <span className="archive-status">{item.status}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="tag-strip">
                  {item.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* STATION 04 — 3D DATA-BUS CAREER HIGHWAY */}
      <section className="station station-experience" id="experience">
        <div className="hud-panel hud-panel-timeline">
          <StationBadge code="ST-04 // Z:-104m → -140m" title="Professional Experience" />
          <h2>
            Architected, taught, <em>and taped out.</em>
          </h2>
          <p className="panel-summary">
            Scroll along the 3D multi-lane silicon bus through industry ASIC leadership, government VLSI instruction, and international AI-hardware research collaborations.
          </p>

          <div className="exp-timeline">
            {experience.map((item, idx) => (
              <article className="exp-card" key={`${item.org}-${idx}`}>
                <div className="exp-card-head">
                  <span className="exp-idx">NODE 0{idx + 1}</span>
                  <span className="exp-period">{item.period}</span>
                </div>
                <h3>{item.role}</h3>
                <strong className="exp-org">{item.org}</strong>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* STATION 05 — RESEARCH, PUBLICATIONS & INTERNATIONAL TALKS */}
      <section className="station station-research" id="research">
        <div className="hud-panel hud-panel-wide">
          <div className="panel-head-flex">
            <div>
              <StationBadge code="ST-05 // Z:-166m" title="Publications & Podium Talks" />
              <h2>
                Peer-reviewed proof <em>& international venues.</em>
              </h2>
            </div>
            <div className="scholar-links">
              <ExternalLink className="hud-link-pill" href={profile.links.scholar}>
                Google Scholar
              </ExternalLink>
              <ExternalLink className="hud-link-pill" href={profile.links.researchgate}>
                ResearchGate
              </ExternalLink>
              <ExternalLink className="hud-link-pill" href={profile.links.orcid}>
                ORCID
              </ExternalLink>
            </div>
          </div>

          {/* International Presentations (Tokyo & London) */}
          <div className="talks-grid">
            {talks.map((talk, i) => (
              <article
                key={talk.title}
                className={activePaper === i ? 'talk-feature is-active' : 'talk-feature'}
                onMouseEnter={() => onSelectPaper(i)}
              >
                <span className="talk-badge">{talk.label}</span>
                <h3>{talk.title}</h3>
                <p>{talk.detail}</p>
                {talk.href && (
                  <ExternalLink className="inline-ext" href={talk.href}>
                    View presentation record
                  </ExternalLink>
                )}
              </article>
            ))}
          </div>

          {/* Manuscripts & Papers */}
          <div className="pub-list">
            {publications.map((pub, i) => {
              const monoIdx = i + talks.length
              return (
                <article
                  key={pub.title}
                  className={activePaper === monoIdx ? 'pub-card is-active' : 'pub-card'}
                  onMouseEnter={() => onSelectPaper(monoIdx)}
                >
                  <div className="pub-meta">
                    <span className="pub-year">{pub.year}</span>
                    <span className="pub-type">{pub.type}</span>
                    <span className="pub-venue">{pub.venue}</span>
                  </div>
                  <h3>{pub.title}</h3>
                  <div className="pub-foot">
                    <span>{pub.authors}</span>
                    {pub.href && (
                      <ExternalLink className="inline-ext" href={pub.href}>
                        DOI / Record
                      </ExternalLink>
                    )}
                  </div>
                </article>
              )
            })}
          </div>

          {/* Academic Supervisors & References */}
          <div className="refs-accordion">
            <button
              type="button"
              className="refs-toggle"
              onClick={() => setShowRefs((v) => !v)}
              aria-expanded={showRefs}
            >
              <span>Academic Supervisors & References ({references.length})</span>
              <span>{showRefs ? '−' : '+'}</span>
            </button>
            {showRefs && (
              <div className="refs-grid">
                {references.map((ref) => (
                  <div className="ref-item" key={ref.name}>
                    <strong>{ref.name}</strong>
                    <span>{ref.role}</span>
                    <small>{ref.org}</small>
                    <a href={`mailto:${ref.email}`}>{ref.email}</a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* STATION 06 — 300MM WAFER / CONTACT */}
      <section className="station station-contact" id="contact">
        <div className="hud-panel hud-panel-contact">
          <StationBadge code="ST-06 // Z:-194m" title="300mm Silicon Wafer · Contact" />
          <h2>
            Have a hard hardware problem? <em>Let’s build the proof.</em>
          </h2>
          <p className="panel-summary">
            Available for AI accelerator architecture, RISC-V SoCs, RTL/FPGA prototyping, physical implementation (Cadence & OpenROAD), and research collaborations.
          </p>

          <a className="contact-email-cta" href={`mailto:${profile.email}`}>
            <span>{profile.email}</span>
            <ArrowIcon diagonal />
          </a>

          <div className="contact-meta-row">
            <a href={`tel:${profile.phone.replaceAll(' ', '')}`}>{profile.phone}</a>
            <span>·</span>
            <span>{profile.location}</span>
          </div>

          <div className="contact-socials">
            <ExternalLink className="btn-3d btn-3d-ghost" href={profile.links.github}>
              GitHub
            </ExternalLink>
            <ExternalLink className="btn-3d btn-3d-ghost" href={profile.links.linkedin}>
              LinkedIn
            </ExternalLink>
            <ExternalLink className="btn-3d btn-3d-ghost" href={profile.links.scholar}>
              Scholar
            </ExternalLink>
            <ExternalLink className="btn-3d btn-3d-ghost" href={profile.links.researchgate}>
              ResearchGate
            </ExternalLink>
            <ExternalLink className="btn-3d btn-3d-ghost" href={profile.links.orcid}>
              ORCID
            </ExternalLink>
            <a className="btn-3d btn-3d-primary" href="./Talha-Alam-Resume.pdf?v=20261208" download="Talha-Alam-CV.pdf">
              <span>Download Full CV</span>
              <ArrowIcon diagonal />
            </a>
          </div>

          <footer className="hud-footer">
            <span>© {new Date().getFullYear()} Talha Alam · Real-time WebGL & Three.js Silicon Portfolio</span>
            <button type="button" onClick={() => scrollToSection('top')}>
              Return to Die Top ↑
            </button>
          </footer>
        </div>
      </section>
    </main>
  )
}
