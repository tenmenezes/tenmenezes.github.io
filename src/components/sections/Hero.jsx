import { Link } from 'react-router-dom'
import { ArrowUpRight, Github, Linkedin } from 'lucide-react'
import { motion } from 'framer-motion'
import { Trans, useTranslation } from 'react-i18next'
import { fadeUp, baseTransition, staggerContainer } from '../../motionConfig'
import { ScrambleText } from '../ui/TextScrambleEffect'
import { AnimatedGridPattern } from '../ui/animated-grid-pattern'
import { TechIcon, techLabel } from '../ui/TechIcon'

// Só a stack do trabalho atual; o resto das tecnologias está na seção de capacidades
const focusSkills = ['csharp', 'dotnet', 'aspnetcore', 'efcore']

const socialClass =
  'flex h-12 w-12 items-center justify-center rounded-full border border-border/80 bg-background/70 text-muted-foreground transition hover:-translate-y-[1px] hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background'

export function Hero() {
  const { t } = useTranslation()
  const title = t('hero.title')

  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] items-center overflow-hidden bg-gradient-to-b from-background via-background to-muted/40">
      <AnimatedGridPattern
        maxOpacity={0.75}
        className="absolute inset-0 z-0 fill-neutral-900/[0.12] stroke-neutral-900/[0.16] opacity-100 [mask-image:radial-gradient(ellipse_at_center,white,transparent_75%)] dark:fill-white/[0.05] dark:stroke-white/[0.08]"
      />
      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 lg:py-20">
        <motion.div
          className="flex flex-col items-center space-y-10 text-center"
          initial="hidden"
          animate="visible"
          variants={staggerContainer(0.1)}
        >
          <motion.div
            className="flex flex-col items-center space-y-6"
            variants={fadeUp}
            transition={{ ...baseTransition, delay: 0.05 }}
          >
            {/* O título real reserva o espaço (invisível) e o efeito embaralha por cima,
                então nada abaixo dele pula quando as letras aparecem */}
            <h1
              aria-label={title}
              className="relative font-mono text-3xl font-medium uppercase tracking-[0.15em] text-foreground sm:text-5xl lg:text-6xl"
            >
              <span className="invisible" aria-hidden="true">{title}</span>
              <span className="absolute inset-0" aria-hidden="true">
                <ScrambleText text={title} />
              </span>
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-foreground sm:text-lg">
              <Trans
                i18nKey="hero.subtitle"
                components={{ strong: <strong className="font-semibold text-foreground" /> }}
              />
            </p>
          </motion.div>

          {/* Chips claros nos dois temas: as cores das marcas precisam de fundo claro para ter contraste */}
          <motion.ul
            className="flex flex-wrap items-center justify-center gap-3"
            variants={staggerContainer(0.08)}
          >
            {focusSkills.map((name) => (
              <motion.li
                key={name}
                variants={fadeUp}
                transition={baseTransition}
                // Concêntrico: badge com 40px de altura (raio 20), ícone de 28px (raio 14) a 6px da borda
                className="inline-flex items-center gap-3 rounded-full border border-neutral-200 bg-white py-1.5 pl-1.5 pr-4 text-xs font-medium uppercase tracking-[0.18em] text-neutral-950 shadow-xl"
              >
                <TechIcon name={name} brand className="h-7 w-7 shrink-0" />
                <span aria-hidden="true">{techLabel(name)}</span>
              </motion.li>
            ))}
          </motion.ul>

          <motion.div
            className="flex flex-wrap items-center justify-center gap-3"
            variants={fadeUp}
            transition={{ ...baseTransition, delay: 0.2 }}
          >
            <Link
              to="/projects"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl border bg-foreground px-5 text-sm font-medium uppercase tracking-[0.25em] text-background shadow-sm transition-all hover:bg-background hover:text-foreground hover:shadow-xl"
            >
              {t('hero.cta')}
              <ArrowUpRight className="ml-1 h-4 w-4 transition-transform group-hover:-translate-y-[1px] group-hover:translate-x-[1px]" />
            </Link>

            <a href="https://github.com/tenmenezes" target="_blank" rel="noreferrer" aria-label="GitHub" className={socialClass}>
              <Github className="h-5 w-5" />
            </a>
            <a href="https://linkedin.com/in/ten-menezes" target="_blank" rel="noreferrer" aria-label="LinkedIn" className={socialClass}>
              <Linkedin className="h-5 w-5" />
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
