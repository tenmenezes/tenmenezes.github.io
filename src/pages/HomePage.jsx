import { Hero } from '../components/sections/Hero'
import { Capabilities } from '../components/sections/Capabilities'
import { ProjectsPreview } from '../components/sections/ProjectsPreview'
import { BlogPreview } from '../components/sections/BlogPreview'
import { ProcessTimeline } from '../components/sections/ProcessTimeline'
import { ContactSection } from '../components/sections/ContactSection'
import { HeroZoomOut } from '../components/motion/HeroZoomOut'

export function HomePage() {
  return (
    <main>
      <HeroZoomOut hero={<Hero />}>
        <Capabilities />
        <ProjectsPreview />
        <ProcessTimeline />
        <BlogPreview />
        <ContactSection />
      </HeroZoomOut>
    </main>
  )
}
