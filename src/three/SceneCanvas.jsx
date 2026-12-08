import { AdaptiveDpr, Preload } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { Suspense } from 'react'
import AboutStackStation from './AboutStackStation'
import ArchiveMatrixStation from './ArchiveMatrixStation'
import CameraRig from './CameraRig'
import ContactWaferStation from './ContactWaferStation'
import Environment3D from './Environment3D'
import ExhibitStation from './ExhibitStation'
import ExperienceBusStation from './ExperienceBusStation'
import HeroStation from './HeroStation'
import ResearchMonolithStation from './ResearchMonolithStation'
import WorkCarouselStation from './WorkCarouselStation'

export default function SceneCanvas({
  visibleProjects,
  activeProject,
  activeArchive,
  onSelectArchive,
  activePaper,
  onSelectPaper,
  onOpenProject,
  onSelectFigure,
}) {
  return (
    <div className="canvas-stage" aria-hidden="true">
      <Canvas
        dpr={[1, 2]}
        camera={{ fov: 42, near: 0.1, far: 110, position: [-2.45, 0.42, 8.2] }}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
      >
        <AdaptiveDpr pixelated />
        <CameraRig />
        <Suspense fallback={null}>
          <Environment3D />
          <HeroStation />
          <AboutStackStation />
          <WorkCarouselStation projects={visibleProjects} onOpenProject={onOpenProject} />
          <ArchiveMatrixStation activeArchive={activeArchive} onSelectArchive={onSelectArchive} />
          <ExperienceBusStation />
          <ResearchMonolithStation activePaper={activePaper} onSelectPaper={onSelectPaper} />
          <ContactWaferStation />
          <ExhibitStation project={activeProject} onSelectFigure={onSelectFigure} />
          <Preload all />
        </Suspense>
        <EffectComposer multisampling={0}>
          <Bloom
            intensity={0.62}
            luminanceThreshold={0.76}
            luminanceSmoothing={0.28}
            mipmapBlur
          />
          <Vignette eskil={false} offset={0.18} darkness={0.68} />
        </EffectComposer>
      </Canvas>
    </div>
  )
}
