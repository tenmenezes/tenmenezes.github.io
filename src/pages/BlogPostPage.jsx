import { useRef } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { posts } from '../data/blog'
import { useLocalized } from '../hooks/useLocalized'
import { DotPattern } from '../components/ui/dot-pattern'
import { MarkdownContent } from '../components/ui/MarkdownContent'
import { RevealTitle } from '../components/motion/RevealTitle'
import { ReadingProgress } from '../components/motion/ReadingProgress'

export function BlogPostPage() {
  const { slug } = useParams()
  const { t, i18n } = useTranslation()
  const { l, formatDate } = useLocalized()
  const articleRef = useRef(null)
  const post = posts.find((p) => p.slug === slug)

  if (!post) return <Navigate to="/blog" replace />

  const { title, date, category, readTime, content } = post

  return (
    <main className="bg-background">
      <ReadingProgress targetRef={articleRef} label={t('blog.readingProgress')} />

      {/* Header */}
      <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-background via-background to-muted/30">
        <DotPattern
          cr={1.2}
          className="absolute inset-0 z-0 text-neutral-400/60 opacity-100 [mask-image:radial-gradient(ellipse_at_center,white,transparent_75%)] dark:text-neutral-400/35"
        />
        <div className="relative z-10 mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-0 lg:py-20">
          <Link
            to="/blog"
            className="mb-8 inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" />
            {t('blog.backToAll')}
          </Link>

          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">
              <time dateTime={date}>{formatDate(date)}</time>
              <span aria-hidden="true" className="h-px w-4 bg-border" />
              <span>{l(category)}</span>
              <span aria-hidden="true" className="h-px w-4 bg-border" />
              <span>{t('blog.readTime', { count: readTime })}</span>
            </div>
            {/* Título longo em caixa normal: lê-se de uma vez, sem o espaçamento das etiquetas */}
            <RevealTitle
              key={i18n.resolvedLanguage}
              className="text-3xl/[1.2] font-medium tracking-tight text-foreground sm:text-4xl/[1.15]"
            >
              {l(title)}
            </RevealTitle>
          </div>
        </div>
      </section>

      {/* Body */}
      <section className="border-b border-border/60">
        <article ref={articleRef} className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-0 lg:py-16">
          <MarkdownContent content={l(content)} />
        </article>
      </section>
    </main>
  )
}
