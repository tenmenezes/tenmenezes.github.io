import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const NAV_HEIGHT = 64

/**
 * A primeira tela fica presa ao fundo como uma imagem. Conforme a pessoa rola,
 * o resto da home sobe por cima dela e o hero se afasta (zoom out), até sumir sob as seções.
 *
 * hero: a primeira tela. children: o resto da página, que desliza por cima.
 */
export function HeroZoomOut({ hero, children }) {
  const stickyRef = useRef(null)
  const frameRef = useRef(null)
  const sheetRef = useRef(null)
  const shadeRef = useRef(null)

  useLayoutEffect(() => {
    const sticky = stickyRef.current
    const frame = frameRef.current
    const sheet = sheetRef.current
    const shade = shadeRef.current

    // Hero mais alto que a tela (celular): ele rola até o fim antes de prender,
    // para que nenhuma parte dele fique escondida sob as seções seguintes.
    const fitTop = () => {
      sticky.style.top = `${Math.min(NAV_HEIGHT, window.innerHeight - sticky.offsetHeight)}px`
    }
    fitTop()
    const resize = new ResizeObserver(fitTop)
    resize.observe(sticky)
    window.addEventListener('resize', fitTop)

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sheet,
          start: 'top bottom',
          end: `top top+=${NAV_HEIGHT}`,
          scrub: 0.6,
        },
      })
      tl.fromTo(frame, { scale: 1, borderRadius: 0 }, { scale: 0.88, borderRadius: 28, ease: 'none' }, 0)
      // Fade force: o escurecimento começa junto com a rolagem e acelera conforme as seções
      // cobrem o hero (curva quadrática: ~23% na metade, ~52% aos 75%, ~75% aos 90%).
      // expo.in deixava tudo para os últimos 10% e o hero parecia não mudar.
      tl.fromTo(shade, { opacity: 0 }, { opacity: 0.92, ease: 'power1.in' }, 0)
    })

    // Coberto por inteiro, o hero deixa de ser pintado (a grade animada para de custar).
    const hide = ScrollTrigger.create({
      trigger: sheet,
      start: `top top+=${NAV_HEIGHT}`,
      onEnter: () => gsap.set(sticky, { visibility: 'hidden' }),
      onLeaveBack: () => gsap.set(sticky, { visibility: 'visible' }),
    })

    return () => {
      resize.disconnect()
      window.removeEventListener('resize', fitTop)
      hide.kill()
      mm.revert()
    }
  }, [])

  return (
    <>
      <div ref={stickyRef} className="sticky z-0">
        <div ref={frameRef} className="relative origin-[50%_35%] overflow-hidden will-change-transform">
          {hero}
          {/* Preto nos dois temas: a ideia é a cena apagando, não sumindo no fundo */}
          <div
            ref={shadeRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-black opacity-0"
          />
        </div>
      </div>

      <div
        ref={sheetRef}
        className="relative z-10 rounded-t-[28px] border-t border-border/60 bg-background shadow-[0_-24px_60px_rgba(0,0,0,0.18)]"
      >
        {children}
      </div>
    </>
  )
}
