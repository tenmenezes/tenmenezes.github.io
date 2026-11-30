import { projects } from '../data/projects'
import { ProjectCard } from '../components/ui/ProjectCard'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { baseTransition, fadeUp, staggerContainer } from '../motionConfig'
import { DotPattern } from '../components/ui/dot-pattern'
import { SwarmBuildItem } from '../components/ui/SwarmBuild'

// Cada card é construído por um cursor com a tecnologia principal do projeto.
// `from` é a origem do voo, em fração do tamanho do card.
const BUILDERS = [
  { color: '#7c3aed', from: { x: -0.45, y: -0.6 } },
  { color: '#0284c7', from: { x: 0.35, y: -0.9 } },
  { color: '#ea580c', from: { x: 1.35, y: -0.6 } },
]

// Atraso entre um card e outro quando vários entram na tela juntos
const BUILD_STAGGER = 0.45

// Quantos cards entram na tela juntos: 3 por linha a partir de md, 1 no mobile
const columnsInView = () =>
  typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches ? 3 : 1

export function ProjectsPage() {
  const { t } = useTranslation()
  const columns = columnsInView()

  return (
    <main className="border-b border-border/60 bg-background">
      {/* Hero */}
      <motion.section
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate="visible"
        className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-background via-background to-muted/30"
      >
        <DotPattern
          cr={1.2}
          className="absolute inset-0 z-0 text-neutral-700/70 opacity-100 [mask-image:radial-gradient(ellipse_at_center,white,transparent_75%)] dark:text-neutral-400/35"
        />

        <div className="relative z-10 mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-0 lg:py-20">

          <motion.p 
            variants={fadeUp}
            transition={baseTransition}
            className="mb-3 text-[0.7rem] uppercase tracking-[0.3em] text-muted-foreground"
          >
            {t('projects.eyebrow')}
          </motion.p>

          <motion.h1
           variants={fadeUp} 
           transition={baseTransition} 
           className="mb-4 text-2xl font-medium uppercase tracking-[0.2em] text-foreground"
          >
            {t('projects.title')}
          </motion.h1>

          <motion.p
           variants={fadeUp} 
           transition={baseTransition} 
           className="max-w-xl text-sm leading-relaxed text-muted-foreground text-justify"
          >
            {t('projects.description')}
          </motion.p>

        </div>

      </motion.section>

      {/* Grid: cards construídos por cursores colaborativos */}
      <section className="overflow-x-clip border-b border-border/60 bg-background">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-0 lg:py-14">
          <div className="grid gap-4 md:grid-cols-3">
            {projects.map((project, index) => {
              const builder = BUILDERS[index % BUILDERS.length]
              return (
                <SwarmBuildItem
                  key={project.slug}
                  label={project.tags[0]?.split(' / ')[0] ?? ''}
                  color={builder.color}
                  from={builder.from}
                  delay={(index % columns) * BUILD_STAGGER}
                >
                  <ProjectCard project={project} />
                </SwarmBuildItem>
              )
            })}
          </div>
        </div>
      </section>
    </main>
  )
}
