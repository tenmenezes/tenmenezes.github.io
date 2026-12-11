import { posts } from '../../data/blog'
import { SectionHeader } from '../ui/SectionHeader'
import { BlogList } from '../ui/BlogList'
import { useTranslation } from 'react-i18next'

export function BlogPreview() {
  const { t } = useTranslation()

  return (
    <section className="border-b border-border/60 bg-background">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 xl:px-0 lg:py-14">
        <SectionHeader
          eyebrow={t('blog.eyebrow')}
          title={t('blog.title')}
          linkTo="/blog"
          linkLabel={t('common.seeAll')}
        />
        <BlogList posts={posts.slice(0, 3)} headingLevel="h3" />
      </div>
    </section>
  )
}
