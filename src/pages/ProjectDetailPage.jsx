import { useParams, Navigate } from 'react-router-dom'
import { ArrowLeft, ExternalLink, Github } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { projects } from '../data/projects'
import { useLocalized } from '../hooks/useLocalized'
import { DotPattern } from '../components/ui/dot-pattern'
import { ProjectScrollScene } from '../components/motion/ProjectScrollScene'
import { TransitionLink } from '../components/motion/TransitionLink'

const buttonBase =
  'inline-flex h-11 items-center gap-2 rounded-xl border px-5 text-[0.7rem] font-medium uppercase tracking-[0.2em] transition-colors'

export function ProjectDetailPage() {
  const { slug } = useParams()
  const { t } = useTranslation()
  const { l } = useLocalized()
  const index = projects.findIndex((p) => p.slug === slug)
  const project = projects[index]

  if (!project) return <Navigate to="/projects" replace />

  const { role, year, details, preview, liveURL, githubURL } = project
  const next = projects[(index + 1) % projects.length]
  // endereço exibido na barra do mockup, sem protocolo e barra final
  const displayURL = liveURL?.replace(/^https?:\/\//, '').replace(/\/$/, '')
  const title = l(project.title)
  const highlights = l(project.highlights)

  return (
    <main className="bg-background">
      {/* Cabeçalho curto: o que é, de quando, em uma frase */}
      <section className="relative overflow-hidden bg-gradient-to-b from-background via-background to-muted/30">
        <DotPattern
          cr={1.2}
          className="absolute inset-0 z-0 text-neutral-400/60 opacity-100 [mask-image:radial-gradient(ellipse_at_center,white,transparent_75%)] dark:text-neutral-400/35"
        />
        <div className="relative z-10 mx-auto max-w-5xl px-4 pb-10 pt-12 sm:px-6 xl:px-0 lg:pt-16">
          <TransitionLink
            to="/projects"
            state={{ from: slug }}
            morphSource="page"
            className="mb-8 inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" />
            {t('projects.backToAll')}
          </TransitionLink>

          <p className="text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">
            {role} · {year}
          </p>
          <h1 className="mt-3 text-2xl font-medium uppercase tracking-[0.2em] text-foreground sm:text-3xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {l(project.summary)}
          </p>
        </div>
      </section>

      {/* O trabalho vem primeiro: o site no ar, logo abaixo do título, rolando com a página.
          key: ao ir para o próximo projeto a cena (pin e imagens) é recriada do zero */}
      <ProjectScrollScene
        key={slug}
        preview={preview}
        url={displayURL}
        label={t('projects.mockupAlt', { title })}
      />

      {/* Visão geral e destaques à esquerda; a ficha técnica à direita */}
      <section className="border-y border-border/60">
        <div className="mx-auto grid max-w-5xl gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] xl:px-0 lg:py-16">
          <div className="space-y-10">
            <div className="space-y-4">
              <h2 className="text-[0.7rem] uppercase tracking-[0.3em] text-muted-foreground">
                {t('projects.overview')}
              </h2>
              <p className="text-base leading-relaxed text-foreground/85">{l(project.description)}</p>
            </div>

            <div className="space-y-4">
              <h2 className="text-[0.7rem] uppercase tracking-[0.3em] text-muted-foreground">
                {t('projects.highlights')}
              </h2>
              <ul className="space-y-3">
                {highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
                    <span aria-hidden="true" className="mt-[0.7em] h-px w-4 flex-shrink-0 bg-muted-foreground/60" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-3">
              {liveURL && (
                <a
                  href={liveURL}
                  target="_blank"
                  rel="noreferrer"
                  className={`${buttonBase} border-foreground bg-foreground text-background hover:bg-background hover:text-foreground`}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {t('projects.visit')}
                </a>
              )}
              {githubURL && (
                <a
                  href={githubURL}
                  target="_blank"
                  rel="noreferrer"
                  className={`${buttonBase} border-border bg-background text-foreground hover:bg-muted`}
                >
                  <Github className="h-3.5 w-3.5" />
                  {t('projects.sourceCode')}
                </a>
              )}
            </div>
          </div>

          <dl className="h-fit divide-y divide-border/60 rounded-xl border border-border/70">
            {details.map(({ label, value }) => (
              <div key={l(label)} className="space-y-1 px-5 py-4">
                <dt className="text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">{l(label)}</dt>
                <dd className="text-sm text-foreground">{l(value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Saída da página: o próximo projeto, em vez de um beco sem saída */}
      {next.slug !== slug && (
        <section>
          <TransitionLink
            to={`/projects/${next.slug}`}
            className="group mx-auto flex max-w-5xl items-center justify-between gap-6 px-4 py-12 sm:px-6 xl:px-0 lg:py-16"
          >
            <div className="space-y-2">
              <p className="text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">
                {t('projects.nextProject')}
              </p>
              <p className="text-xl font-medium uppercase tracking-[0.2em] text-foreground transition-opacity group-hover:opacity-70 sm:text-2xl">
                {l(next.title)}
              </p>
            </div>
            <div className="hidden w-48 overflow-hidden rounded-lg border border-border/60 sm:block">
              <img
                src={next.preview.desktop}
                alt=""
                loading="lazy"
                decoding="async"
                data-morph
                className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
              />
            </div>
          </TransitionLink>
        </section>
      )}
    </main>
  )
}
