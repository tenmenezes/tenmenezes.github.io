import { TransitionLink } from '../motion/TransitionLink'
import { useTranslation } from 'react-i18next'
import { useLocalized } from '../../hooks/useLocalized'

// morph: este card é o destino da volta (a pessoa veio da página deste projeto),
// então o mockup encolhe de volta até ele.
export function ProjectCard({ project, morph = false }) {
  const { t } = useTranslation()
  const { l } = useLocalized()
  const { slug, title, tags, preview, summary } = project

  return (
    <TransitionLink
      to={`/projects/${slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border/70 bg-background/80 transition-colors hover:border-foreground/30 focus-visible:border-foreground/60"
    >
      <div className="aspect-[16/10] overflow-hidden border-b border-border/60 bg-muted">
        <img
          src={preview.desktop}
          alt=""
          loading="lazy"
          decoding="async"
          data-morph
          data-morph-target={morph ? '' : undefined}
          className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <h2 className="text-sm font-medium uppercase tracking-[0.2em] text-foreground">{l(title)}</h2>
        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{l(summary)}</p>
        <p className="mt-auto pt-2 text-xs text-muted-foreground">
          <span className="sr-only">{t('projects.stack')}: </span>
          {tags.join(' · ')}
        </p>
      </div>
    </TransitionLink>
  )
}
