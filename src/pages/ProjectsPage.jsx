import { projects } from '../data/projects'
import { ProjectCard } from '../components/ui/ProjectCard'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import { baseTransition, fadeUp, staggerContainer } from '../motionConfig'
import { DotPattern } from '../components/ui/dot-pattern'
import { RevealTitle } from '../components/motion/RevealTitle'

export function ProjectsPage() {
  const { t, i18n } = useTranslation()
  // Voltando da página de um projeto: o card dele recebe o mockup que encolhe
  const from = useLocation().state?.from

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
          className="absolute inset-0 z-0 text-neutral-400/60 opacity-100 [mask-image:radial-gradient(ellipse_at_center,white,transparent_75%)] dark:text-neutral-400/35"
        />

        <div className="relative z-10 mx-auto max-w-5xl px-4 py-16 sm:px-6 xl:px-0 lg:py-20">
          <motion.p
            variants={fadeUp}
            transition={baseTransition}
            className="mb-3 text-[0.7rem] uppercase tracking-[0.3em] text-muted-foreground"
          >
            {t('projects.eyebrow')}
          </motion.p>

          <RevealTitle
            key={i18n.resolvedLanguage}
            className="mb-4 text-2xl font-medium uppercase tracking-[0.2em] text-foreground"
          >
            {t('projects.title')}
          </RevealTitle>

          <motion.p
            variants={fadeUp}
            transition={baseTransition}
            className="max-w-xl text-sm leading-relaxed text-muted-foreground"
          >
            {t('projects.description')}
          </motion.p>
        </div>
      </motion.section>

      {/* Cada card mostra o site no ar; ao abrir, o print cresce até o mockup do projeto */}
      <section className="bg-background">
        <motion.ul
          className="mx-auto grid max-w-5xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-3 xl:px-0 lg:py-14"
          // Na volta de um projeto os cards já estão lá: o card de destino precisa estar visível
          // no instante em que a View Transition fotografa a página
          initial={from ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={staggerContainer(0.08)}
        >
          {projects.map((project) => (
            <motion.li key={project.slug} variants={fadeUp} transition={baseTransition}>
              <ProjectCard project={project} morph={project.slug === from} />
            </motion.li>
          ))}
        </motion.ul>
      </section>
    </main>
  )
}
