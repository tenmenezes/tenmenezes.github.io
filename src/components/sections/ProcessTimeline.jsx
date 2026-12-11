import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { animate } from 'animejs'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { professionalTimeline, learningTimeline } from '../../data/site'
import { useLocalized } from '../../hooks/useLocalized'

gsap.registerPlugin(ScrollTrigger)

// "Cargo · Empresa — Período" vira partes separadas, para cada uma ter o seu peso
function parseTitle(text) {
  const [main, period = ''] = text.split(' — ')
  const [role, org = ''] = main.split(' · ')
  return { role, org, period, year: period.match(/\d{4}/)?.[0] ?? '' }
}

// Dois trilhos, na ordem da rolagem: o profissional e depois o acadêmico
function useTracks() {
  const { t } = useTranslation()
  const { l } = useLocalized()
  const build = (list, group) =>
    list.map((s) => ({ ...s, group, ...parseTitle(l(s.title)), text: l(s.description) }))
  return [
    { id: 'professional', label: t('timeline.experience'), steps: build(professionalTimeline, t('timeline.experience')) },
    { id: 'academic', label: t('timeline.learning'), steps: build(learningTimeline, t('timeline.learning')) },
  ]
}

// compact: dentro da cena presa, em telas baixas o cabeçalho cede espaço ao texto da etapa
function Header({ compact = false }) {
  const { t } = useTranslation()
  return (
    <div className="space-y-2">
      <p className={`text-[0.7rem] uppercase tracking-[0.3em] text-muted-foreground ${compact ? 'short:hidden' : ''}`}>
        {t('timeline.eyebrow')}
      </p>
      <h2
        id="journey-title"
        className={`text-2xl font-medium tracking-tight text-foreground sm:text-3xl ${compact ? 'short:text-xl' : ''}`}
      >
        {t('timeline.title')}
      </h2>
    </div>
  )
}

// A mesma grade do hero da home, parada e bem apagada: o fundo da cena vem do próprio site
function Grid() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      style={{
        backgroundImage:
          'linear-gradient(hsl(var(--foreground) / 0.06) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground) / 0.06) 1px, transparent 1px)',
        backgroundSize: '56px 56px',
      }}
    />
  )
}

/**
 * A trajetória como uma aba: ao chegar nela, o painel cresce até ocupar a tela (zoom in); cada
 * etapa nasce do seu ponto no trilho e volta para ele quando a próxima chega; no fim, o painel
 * encolhe (zoom out) e devolve a página.
 *
 * Dois trilhos paralelos (profissional e acadêmica) mostram de relance que estudo e trabalho
 * correm juntos. Atrás do texto, o ano da etapa em contorno, grande, e a grade do hero.
 *
 * GSAP conduz o zoom, a máscara que brota de cada ponto e o preenchimento dos trilhos pela rolagem;
 * anime.js marca o ponto que acabou de ser alcançado; Motion troca o ano do fundo.
 */
function JourneyZoom({ tracks }) {
  const { t } = useTranslation()
  const steps = tracks.flatMap((track) => track.steps)
  const sectionRef = useRef(null)
  const panelRef = useRef(null)
  const nodeRefs = useRef([])
  const ringRefs = useRef([])
  const railRefs = useRef([])
  const triggerRef = useRef(null)
  const [active, setActive] = useState(0)

  useLayoutEffect(() => {
    const section = sectionRef.current
    const panel = panelRef.current
    const items = gsap.utils.toArray('[data-step]', panel)
    const nodes = nodeRefs.current
    let current = -1

    // Centro do ponto i nas coordenadas da própria etapa, e o raio que cobre a etapa inteira.
    // O painel pode estar em escala (zoom), então as medidas voltam para o tamanho real.
    const origin = (i) => {
      const scale = gsap.getProperty(panel, 'scale') || 1
      const n = nodes[i].getBoundingClientRect()
      const b = items[i].getBoundingClientRect()
      const x = (n.left + n.width / 2 - b.left) / scale
      const y = (n.top + n.height / 2 - b.top) / scale
      const w = b.width / scale
      const h = b.height / scale
      const r = Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y))
      return { x, y, r }
    }
    const closed = (i) => () => { const o = origin(i); return `circle(0px at ${o.x}px ${o.y}px)` }
    const open = (i) => () => { const o = origin(i); return `circle(${o.r}px at ${o.x}px ${o.y}px)` }

    // O anel do ponto alcançado se expande uma vez (não fica pulsando)
    const ping = (i) => {
      const ring = ringRefs.current[i]
      if (ring) animate(ring, { scale: [1, 2.6], opacity: [0.5, 0], duration: 700, ease: 'outQuad' })
    }

    const ctx = gsap.context(() => {
      gsap.set(items, { autoAlpha: 0 })

      const tl = gsap.timeline({ defaults: { ease: 'none' } })
      tl.fromTo(panel, { scale: 0.86, borderRadius: 28 }, { scale: 1, borderRadius: 0, duration: 1 })

      // Sequencial: a etapa anterior volta para o seu ponto antes da próxima nascer do dela,
      // para nunca haver dois textos ao mesmo tempo
      items.forEach((item, i) => {
        if (i > 0) {
          tl.to(items[i - 1], { clipPath: closed(i - 1), duration: 0.3, ease: 'power1.in' })
          tl.set(items[i - 1], { autoAlpha: 0 })
        }
        tl.set(item, { autoAlpha: 1 })
        tl.fromTo(item, { clipPath: closed(i) }, { clipPath: open(i), duration: 0.4, ease: 'power2.out' })
        tl.addLabel(`step${i}`, '<')
        tl.to({}, { duration: 0.6 })
      })

      // Cada trilho se preenche do seu primeiro ao seu último ponto
      let start = 0
      tracks.forEach((track, k) => {
        const first = tl.labels[`step${start}`]
        const last = tl.labels[`step${start + track.steps.length - 1}`]
        tl.fromTo(railRefs.current[k], { scaleX: 0 }, { scaleX: 1, duration: Math.max(0.01, last - first) }, first)
        start += track.steps.length
      })

      tl.to(panel, { scale: 0.86, borderRadius: 28, duration: 1 })

      const labels = items.map((_, i) => tl.labels[`step${i}`])

      // A etapa ativa segue o que está na tela: o onUpdate da própria timeline também roda enquanto
      // o scrub alcança a rolagem (o do ScrollTrigger para quando a rolagem para, e o ponto ficava
      // uma etapa atrás do texto)
      tl.eventCallback('onUpdate', () => {
        const time = tl.time()
        let index = 0
        // Troca no instante em que a próxima etapa começa a nascer: enquanto a anterior encolhe,
        // o ponto ativo ainda é o dela
        labels.forEach((at, i) => {
          if (time >= at - 0.001) index = i
        })
        if (index !== current) {
          current = index
          setActive(index)
          ping(index)
        }
      })

      triggerRef.current = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => `+=${window.innerHeight * (items.length * 0.75 + 1.5)}`,
        pin: true,
        scrub: 0.6,
        animation: tl,
        invalidateOnRefresh: true,
      })
    }, section)

    return () => ctx.revert()
    // Só o número de etapas: `tracks` é recriado a cada render (setActive), e depender dele
    // desmontaria a cena a cada troca de etapa. Outro idioma remonta pelo key do pai.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps.length])

  // Um clique no ponto leva a rolagem até a etapa dele
  const goTo = (i) => {
    const st = triggerRef.current
    if (!st) return
    window.scrollTo({ top: st.labelToScroll(`step${i}`) + 2, behavior: 'smooth' })
  }

  const year = steps[active]?.year
  let index = -1

  return (
    <section
      ref={sectionRef}
      aria-labelledby="journey-title"
      className="relative h-[100svh] overflow-hidden bg-background"
    >
      <div className="flex h-full items-stretch pt-16">
        <div
          ref={panelRef}
          className="relative w-full overflow-hidden border border-border/60 bg-muted/30 will-change-transform"
        >
          <Grid />

          {/* short: em telas baixas (até 700px) tudo aperta para a etapa mais longa caber
              entre o título e os trilhos (medido em 320x568) */}
          <div className="relative mx-auto flex h-full max-w-5xl flex-col px-4 py-8 sm:px-6 xl:px-0 lg:py-10 short:py-4">
            <Header compact />

            <div className="relative mt-6 flex-1 short:mt-3">
              {/* O ano da etapa, grande e só em contorno: situa no tempo sem competir com o texto */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-end justify-end overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={year}
                    initial={{ opacity: 0, y: '18%' }}
                    animate={{ opacity: 1, y: '0%' }}
                    exit={{ opacity: 0, y: '-12%' }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="select-none font-medium leading-[0.8] tracking-tighter text-transparent tabular-nums [-webkit-text-stroke:1px_hsl(var(--foreground)/0.14)] text-[clamp(7rem,24vw,19rem)]"
                  >
                    {year}
                  </motion.span>
                </AnimatePresence>
              </div>

              <ol className="relative h-full">
                {steps.map((step) => (
                  <li
                    key={`${step.group}-${step.number}`}
                    data-step
                    className="absolute inset-0 flex flex-col justify-center"
                  >
                    <p className="text-[0.7rem] uppercase tracking-[0.3em] text-muted-foreground">
                      {step.group}
                      {step.period && <span className="text-foreground/70"> · {step.period}</span>}
                    </p>
                    <h3 className="mt-4 max-w-3xl text-3xl/[1.25] font-medium tracking-tight text-foreground sm:text-5xl/[1.2] short:mt-2 short:text-2xl/[1.2]">
                      {step.role}
                    </h3>
                    {step.org && <p className="mt-3 text-base text-muted-foreground sm:text-lg short:mt-1 short:text-sm">{step.org}</p>}
                    <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base short:mt-3 short:text-sm short:leading-normal">
                      {step.text}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Os trilhos: um ponto por etapa; o texto de cima nasce do ponto ativo */}
            <div className="mt-6 space-y-4 sm:space-y-3 short:mt-3 short:space-y-2">
              {tracks.map((track, k) => (
                <div key={track.id} className="grid gap-2 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:items-center sm:gap-6 short:gap-1">
                  <p className="text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">{track.label}</p>
                  <div className="relative h-10 short:h-8">
                    <div className="absolute inset-x-0 top-[0.4375rem] h-px bg-border" />
                    <div
                      ref={(el) => (railRefs.current[k] = el)}
                      className="absolute inset-x-0 top-[0.4375rem] h-px origin-left scale-x-0 bg-foreground/70"
                    />
                    {track.steps.map((step, j) => {
                      index += 1
                      const i = index
                      const state = i === active ? 'active' : i < active ? 'visited' : 'next'
                      const left = track.steps.length === 1 ? 0 : (j / (track.steps.length - 1)) * 100
                      return (
                        <button
                          key={step.number}
                          type="button"
                          onClick={() => goTo(i)}
                          aria-label={t('timeline.goToStep', { step: step.role })}
                          aria-current={i === active ? 'step' : undefined}
                          className="group absolute top-0 flex -translate-x-1/2 flex-col items-center gap-1.5 rounded-full outline-none"
                          style={{ left: `${left}%` }}
                        >
                          <span className="relative flex h-[0.875rem] w-[0.875rem] items-center justify-center">
                            <span
                              ref={(el) => (ringRefs.current[i] = el)}
                              aria-hidden="true"
                              className="absolute inset-0 rounded-full border border-foreground opacity-0"
                            />
                            <span
                              ref={(el) => (nodeRefs.current[i] = el)}
                              className={`block rounded-full border transition-all duration-300 group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-background ${
                                state === 'active'
                                  ? 'h-[0.875rem] w-[0.875rem] border-foreground bg-foreground'
                                  : state === 'visited'
                                    ? 'h-2 w-2 border-foreground/70 bg-foreground/70'
                                    : 'h-2 w-2 border-muted-foreground/60 bg-background group-hover:border-foreground'
                              }`}
                            />
                          </span>
                          <span
                            className={`text-[0.6rem] tabular-nums tracking-[0.15em] transition-colors ${
                              state === 'active' ? 'text-foreground' : 'text-muted-foreground'
                            }`}
                          >
                            {step.year}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// Com movimento reduzido: a mesma trajetória, inteira e parada, dividida nos dois trilhos
function JourneyStatic({ tracks }) {
  return (
    <section aria-labelledby="journey-title" className="border-b border-border/60 bg-background">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 xl:px-0 lg:py-16">
        <Header />
        <div className="mt-10 grid gap-12 md:grid-cols-2">
          {tracks.map((track) => (
            <div key={track.id}>
              <h3 className="text-[0.7rem] uppercase tracking-[0.3em] text-muted-foreground">{track.label}</h3>
              <ol className="mt-4 divide-y divide-border/60">
                {track.steps.map((step) => (
                  <li key={step.number} className="py-6 first:pt-2">
                    <p className="text-[0.7rem] uppercase tracking-[0.25em] text-muted-foreground">{step.period}</p>
                    <p className="mt-2 text-lg font-medium tracking-tight text-foreground">{step.role}</p>
                    {step.org && <p className="mt-1 text-sm text-muted-foreground">{step.org}</p>}
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function ProcessTimeline() {
  const { i18n } = useTranslation()
  const tracks = useTracks()
  const reduceMotion = useReducedMotion()

  if (reduceMotion) return <JourneyStatic tracks={tracks} />
  // key: ao trocar de idioma a cena remonta, com os textos e as medidas do idioma novo
  return <JourneyZoom key={i18n.resolvedLanguage} tracks={tracks} />
}
