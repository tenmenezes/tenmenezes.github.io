import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useLocalized } from '../../hooks/useLocalized'
import { fadeUp, baseTransition, staggerContainer } from '../../motionConfig'

/**
 * As anotações num card só, uma por linha, separadas por uma barra fina mais clara que a borda:
 * o mesmo padrão dos projetos na home. A data fica numa coluna própria, para a leitura descer
 * pelos títulos.
 */
export function BlogList({ posts, headingLevel = 'h2' }) {
  const { t } = useTranslation()
  const { l, formatDate } = useLocalized()
  const Heading = headingLevel

  return (
    <motion.ul
      className="overflow-hidden rounded-xl border border-border/70 bg-background/80"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={staggerContainer(0.1)}
    >
      {posts.map((post, index) => (
        <Fragment key={post.slug}>
          {index > 0 && <li aria-hidden="true" className="mx-5 h-px bg-muted-foreground/40 sm:mx-6" />}
          <motion.li variants={fadeUp} transition={baseTransition}>
            <Link
              to={`/blog/${post.slug}`}
              className="group grid gap-2 px-5 py-6 transition-colors hover:bg-muted/40 focus-visible:bg-muted/40 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6 sm:px-6"
            >
              <div className="flex gap-3 text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground sm:flex-col sm:gap-1 sm:pt-0.5">
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <span>{l(post.category)}</span>
              </div>
              <div className="space-y-2">
                <Heading className="text-base font-medium text-foreground transition-opacity group-hover:opacity-80">
                  {l(post.title)}
                </Heading>
                <p className="text-sm leading-relaxed text-muted-foreground">{l(post.excerpt)}</p>
                <p className="text-xs text-muted-foreground">{t('blog.readTime', { count: post.readTime })}</p>
              </div>
            </Link>
          </motion.li>
        </Fragment>
      ))}
    </motion.ul>
  )
}
