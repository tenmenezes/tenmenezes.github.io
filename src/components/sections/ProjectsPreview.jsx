import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { projects } from '../../data/projects'
import { SectionHeader } from '../ui/SectionHeader'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useLocalized } from '../../hooks/useLocalized'
import { fadeUp, baseTransition, staggerContainer } from '../../motionConfig'

export function ProjectsPreview() {
  const { t } = useTranslation()
  const { l } = useLocalized()
  const list = projects.slice(0, 3)

  return (
    <section className="border-b border-border/60 bg-background">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 xl:px-0 lg:py-14">
        <SectionHeader
          eyebrow={t('projects.eyebrow')}
          title={t('projects.title')}
          linkTo="/projects"
          linkLabel={t('common.seeAll')}
        />

        {/* Um card só; cada projeto é uma linha, separada por uma barra fina mais clara que a borda */}
        <motion.ul
          className="overflow-hidden rounded-xl border border-border/70 bg-background/80"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={staggerContainer(0.1)}
        >
          {list.map((project, index) => (
            <Fragment key={project.slug}>
              {index > 0 && (
                <li aria-hidden="true" className="mx-5 h-px bg-muted-foreground/40 sm:mx-6" />
              )}
              <motion.li variants={fadeUp} transition={baseTransition}>
                <Link
                  to={`/projects/${project.slug}`}
                  className="group grid gap-3 px-5 py-5 transition-colors hover:bg-muted/40 focus-visible:bg-muted/40 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-6"
                >
                  <div className="space-y-2">
                    <div className="flex items-baseline gap-3">
                      <h3 className="text-sm font-medium uppercase tracking-[0.2em] text-foreground">
                        {l(project.title)}
                      </h3>
                      <span className="text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">
                        {project.role} · {project.year}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{project.tags.join(' · ')}</p>
                  </div>
                  <span className="text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground transition-colors group-hover:text-foreground">
                    {t('projects.viewProject')}
                  </span>
                </Link>
              </motion.li>
            </Fragment>
          ))}
        </motion.ul>
      </div>
    </section>
  )
}
