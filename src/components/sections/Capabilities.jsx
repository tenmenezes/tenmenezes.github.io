import { capabilities } from '../../data/site'
import { motion } from 'framer-motion'
import { fadeUp, baseTransition, staggerContainer } from '../../motionConfig'
import { useTranslation } from 'react-i18next'
import { useLocalized } from '../../hooks/useLocalized'
import { TechIcon, techLabel } from '../ui/TechIcon'

function TechList({ names, size }) {
  const big = size === 'lg'
  return (
    <ul className={`flex flex-wrap ${big ? 'gap-x-8 gap-y-4' : 'gap-x-4 gap-y-3'}`}>
      {names.map((name) => (
        <li
          key={name}
          className={`flex items-center gap-2 ${big ? 'text-foreground' : 'text-muted-foreground'}`}
        >
          <TechIcon name={name} className={big ? 'h-7 w-7' : 'h-4 w-4'} />
          <span className={big ? 'text-sm' : 'text-xs'} aria-hidden="true">
            {techLabel(name)}
          </span>
        </li>
      ))}
    </ul>
  )
}

// O foco atual ocupa a largura toda: texto à esquerda, a stack principal à direita
function FocusArea({ area, l, t }) {
  const { title, description, tech = [], secondaryTech = [], items = [] } = area
  return (
    // Ordem no DOM = ordem no celular: texto, stack principal, secundárias.
    // No desktop a stack principal vai para a coluna da direita, ocupando as duas linhas.
    <article className="grid gap-6 p-6 sm:p-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-center md:gap-x-12 md:gap-y-5">
      <div className="space-y-2">
        <p className="text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">
          {t('capabilities.focus')}
        </p>
        <h3 className="text-xl font-medium tracking-tight text-foreground sm:text-2xl">{l(title)}</h3>
        <p className="text-[0.8rem] leading-relaxed text-muted-foreground">{l(description)}</p>
      </div>

      <ul className="grid grid-cols-2 gap-6 md:col-start-2 md:row-span-2 md:row-start-1">
        {tech.map((name) => (
          <li key={name} className="flex items-center gap-3 text-foreground">
            <TechIcon name={name} className="h-8 w-8 shrink-0" />
            <span className="text-sm" aria-hidden="true">{techLabel(name)}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 md:col-start-1">
        {secondaryTech.length > 0 && <TechList names={secondaryTech} size="sm" />}
        {items.length > 0 && (
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
            {items.map((item) => (
              <li key={l(item)}>{l(item)}</li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}

function Area({ area, l, t }) {
  const { focus, title, description, tech = [], secondaryTech = [], items = [] } = area
  return (
    <article className={focus ? 'space-y-5 p-6 sm:p-8' : 'space-y-3 p-6 sm:px-8'}>
      <div className="space-y-2">
        {focus && (
          <p className="text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">
            {t('capabilities.focus')}
          </p>
        )}
        <h3
          className={
            focus
              ? 'text-xl font-medium tracking-tight text-foreground sm:text-2xl'
              : 'text-sm font-medium text-foreground'
          }
        >
          {l(title)}
        </h3>
        <p className={`text-[0.8rem] leading-relaxed text-muted-foreground ${focus ? 'max-w-2xl' : ''}`}>
          {l(description)}
        </p>
      </div>

      {tech.length > 0 && <TechList names={tech} size={focus ? 'lg' : 'sm'} />}

      {(secondaryTech.length > 0 || items.length > 0) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          {secondaryTech.length > 0 && <TechList names={secondaryTech} size="sm" />}
          {items.length > 0 && (
            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
              {items.map((item) => (
                <li key={l(item)}>{l(item)}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </article>
  )
}

export function Capabilities() {
  const { t } = useTranslation()
  const { l } = useLocalized()
  const [focusArea, ...others] = capabilities

  return (
    <section className="border-b border-border/60" aria-labelledby="capabilities-title">
      <motion.div
        className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 xl:px-0 lg:py-14"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={staggerContainer(0.12)}
      >
        {/* Título e descrição dividem uma linha: nada fica sozinho numa coluna vazia */}
        <motion.div
          className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-end md:gap-12"
          variants={fadeUp}
          transition={baseTransition}
        >
          <div className="space-y-2">
            <p className="text-[0.7rem] uppercase tracking-[0.3em] text-muted-foreground">
              {t('capabilities.eyebrow')}
            </p>
            <h2
              id="capabilities-title"
              className="text-lg font-medium uppercase tracking-[0.2em] text-foreground"
            >
              {t('capabilities.title')}
            </h2>
          </div>
          <p className="text-[0.8rem] leading-relaxed text-muted-foreground">
            {t('capabilities.description')}
          </p>
        </motion.div>

        {/* Um card só, na largura toda: o foco atual em cima; as outras áreas lado a lado abaixo */}
        <motion.div
          className="overflow-hidden rounded-xl border border-border/70 bg-background/60"
          variants={fadeUp}
          transition={baseTransition}
        >
          <FocusArea area={focusArea} l={l} t={t} />
          <div className="grid divide-y divide-border/60 border-t border-border/60 md:grid-cols-2 md:divide-x md:divide-y-0">
            {others.map((area) => (
              <Area key={l(area.title)} area={area} l={l} t={t} />
            ))}
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}
