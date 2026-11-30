import { useEffect, useLayoutEffect, useRef } from 'react'
import { stagger, useAnimate, useInView, useReducedMotion } from 'framer-motion'

const EASE = [0.22, 1, 0.36, 1]
const wait = (s) => new Promise((resolve) => setTimeout(resolve, s * 1000))

// Partes do card que o cursor "constrói". O card filho marca cada parte com data-build.
const part = (root, name) => root.querySelector(`[data-build="${name}"]`)

function CursorArrow({ color }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }}
    >
      <path
        d="M4 2.5 20 10.2l-6.9 1.9L9.6 19 4 2.5Z"
        fill={color}
        stroke="white"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Envolve um card e faz um cursor colaborativo construí-lo quando ele entra na tela:
 * desenha o retângulo arrastando, "escreve" o título e solta as tags.
 *
 * O filho precisa marcar as partes com data-build="frame|meta|title|tags|footer".
 */
export function SwarmBuildItem({ children, label, color, from, delay = 0 }) {
  const [scope, animate] = useAnimate()
  const inView = useInView(scope, { once: true, amount: 0.5 })
  const reduceMotion = useReducedMotion()
  const startedRef = useRef(false)

  // Esconde as partes antes do primeiro paint para não piscar o card pronto
  useLayoutEffect(() => {
    if (reduceMotion) return
    const root = scope.current
    for (const name of ['frame', 'meta', 'title', 'footer']) {
      const el = part(root, name)
      if (el) el.style.opacity = '0'
    }
    for (const tag of part(root, 'tags')?.children ?? []) tag.style.opacity = '0'
    // Enquanto invisível, o card não pode receber foco nem clique
    root.inert = true
  }, [reduceMotion, scope])

  useEffect(() => {
    if (!inView || reduceMotion || startedRef.current) return
    startedRef.current = true

    const root = scope.current
    const frame = part(root, 'frame')
    const meta = part(root, 'meta')
    const title = part(root, 'title')
    const footer = part(root, 'footer')
    const tags = [...(part(root, 'tags')?.children ?? [])]
    const cursor = root.querySelector('[data-swarm="cursor"]')
    const ripple = root.querySelector('[data-swarm="ripple"]')
    const rect = root.querySelector('[data-swarm="rect"]')

    // Posições relativas ao wrapper, medidas com as partes ainda invisíveis (só opacidade, sem layout shift)
    const box = root.getBoundingClientRect()
    const pos = (r) => ({ x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height })
    const f = pos(frame.getBoundingClientRect())
    const range = document.createRange()
    range.selectNodeContents(title)
    const text = pos(range.getBoundingClientRect())
    const titleBox = pos(title.getBoundingClientRect())
    const firstTag = tags[0] ? pos(tags[0].getBoundingClientRect()) : null

    // Revela o título só na largura do texto, para acompanhar o cursor "digitando"
    const hiddenInset = `inset(0px ${titleBox.w}px 0px 0px)`
    const shownInset = `inset(0px ${Math.max(0, titleBox.w - (text.x - titleBox.x) - text.w)}px 0px 0px)`

    const click = () =>
      animate(ripple, { scale: [0, 2.2], opacity: [0.45, 0] }, { duration: 0.45, ease: 'easeOut' })

    const run = async () => {
      // Origem do voo: fração do tamanho do card, relativa ao canto superior esquerdo
      cursor.style.transform = `translate(${f.x + from.x * f.w}px, ${f.y + from.y * f.h}px)`
      rect.style.left = `${f.x}px`
      rect.style.top = `${f.y}px`
      title.style.clipPath = hiddenInset

      await wait(delay)

      // 1. Voa até o canto do card
      await animate(
        cursor,
        { x: [f.x + from.x * f.w, f.x], y: [f.y + from.y * f.h, f.y], opacity: [0, 1] },
        { duration: 0.7, ease: EASE }
      )

      // 2. Clica e arrasta desenhando o retângulo do card
      click()
      animate(rect, { opacity: 1 }, { duration: 0.1 })
      await Promise.all([
        animate(cursor, { x: f.x + f.w, y: f.y + f.h }, { duration: 0.75, ease: 'easeInOut' }),
        animate(rect, { width: [0, f.w], height: [0, f.h] }, { duration: 0.75, ease: 'easeInOut' }),
      ])

      // 3. O retângulo vira o card
      await Promise.all([
        animate(frame, { opacity: 1 }, { duration: 0.35 }),
        animate(rect, { opacity: 0 }, { duration: 0.35 }),
        animate(meta, { opacity: 1 }, { duration: 0.35, delay: 0.1 }),
      ])

      // 4. "Escreve" o título
      const ty = text.y + text.h * 0.55
      await animate(cursor, { x: text.x, y: ty }, { duration: 0.4, ease: EASE })
      click()
      title.style.opacity = '1'
      await Promise.all([
        animate(title, { clipPath: [hiddenInset, shownInset] }, { duration: 0.55, ease: 'linear' }),
        animate(cursor, { x: text.x + text.w }, { duration: 0.55, ease: 'linear' }),
      ])
      title.style.clipPath = ''

      // 5. Solta as tags
      if (firstTag) {
        await animate(
          cursor,
          { x: firstTag.x + firstTag.w * 0.5, y: firstTag.y + firstTag.h * 0.6 },
          { duration: 0.35, ease: EASE }
        )
        click()
        await animate(
          tags,
          { opacity: [0, 1], scale: [0.6, 1] },
          { duration: 0.3, delay: stagger(0.08), ease: EASE }
        )
      }

      // 6. Rodapé aparece e o cursor sai; o card já pode ser usado
      animate(footer, { opacity: 1 }, { duration: 0.35 })
      root.inert = false
      await animate(
        cursor,
        { x: f.x + f.w + 30, y: f.y + f.h + 20, opacity: 0 },
        { duration: 0.5, ease: 'easeIn' }
      )
    }

    // Se algo falhar (ex.: card desmontado no meio), revela tudo para o card não ficar invisível
    run().catch(() => {
      root.inert = false
      for (const el of [frame, meta, title, footer, ...tags]) {
        if (!el) continue
        el.style.opacity = '1'
        el.style.clipPath = ''
      }
    })
  }, [inView, reduceMotion, animate, scope, delay, from])

  return (
    <div ref={scope} className="relative h-full">
      {children}

      {!reduceMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
          {/* Retângulo de seleção desenhado pelo arraste */}
          <div
            data-swarm="rect"
            className="absolute h-0 w-0 rounded-xl border border-dashed opacity-0"
            style={{ borderColor: color, backgroundColor: `${color}0f` }}
          />

          <div data-swarm="cursor" className="absolute left-0 top-0 opacity-0">
            <span
              data-swarm="ripple"
              className="absolute -left-2 -top-2 h-4 w-4 rounded-full opacity-0"
              style={{ backgroundColor: color }}
            />
            <CursorArrow color={color} />
            <span
              className="absolute left-3.5 top-4 whitespace-nowrap rounded-md px-1.5 py-0.5 font-mono text-[0.62rem] font-medium tracking-wide text-white shadow-md"
              style={{ backgroundColor: color }}
            >
              {label}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
