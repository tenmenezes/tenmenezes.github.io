import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, useReducedMotion } from 'framer-motion'
import { Safari } from '@/components/ui/safari'
import { Iphone } from '@/components/ui/iphone'
import { baseTransition } from '../../motionConfig'

gsap.registerPlugin(ScrollTrigger)

// Espera o zoom de entrada (0,6s) terminar antes de armar a cena; ver o comentário do componente
const ARM_DELAY_MS = 700

// Quanto a imagem de página inteira precisa subir para mostrar o fim do site
const travel = (img) => Math.max(0, img.offsetHeight - img.parentElement.offsetHeight)

/**
 * O site no ar dentro do navegador e do celular. Quando o mockup chega ao centro da tela ele fica
 * preso, e a rolagem passa a descer o site lá dentro: o navegador e o celular percorrem a página
 * inteira juntos, do topo ao rodapé, e depois a página segue.
 *
 * Sem pin com movimento reduzido: a primeira dobra fica parada, como antes, e a página inteira
 * nem é baixada.
 *
 * A cena só é armada depois do zoom de entrada (View Transition de 0,6s): baixar e decodificar
 * ~1MB de imagens e recalcular o ScrollTrigger no meio do zoom derrubava quadros na primeira visita.
 * Até lá o mockup mostra a primeira dobra, que é idêntica ao topo da página inteira.
 */
export function ProjectScrollScene({ preview, url, label }) {
  const sceneRef = useRef(null)
  const figureRef = useRef(null)
  const desktopRef = useRef(null)
  const phoneRef = useRef(null)
  const { i18n } = useTranslation()
  const reduceMotion = useReducedMotion()
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    if (reduceMotion) return
    const id = setTimeout(() => setArmed(true), ARM_DELAY_MS)
    return () => clearTimeout(id)
  }, [reduceMotion])

  useLayoutEffect(() => {
    if (!armed) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const desktop = desktopRef.current
      const phone = phoneRef.current
      if (!desktop || !phone) return

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          // Prende pelo centro da figura (não da seção, que tem espaço embaixo), meia navbar abaixo
          // do centro da tela: o mockup fica centrado no espaço visível
          trigger: figureRef.current,
          start: 'center center+=32',
          pin: sceneRef.current,
          // O site desce na mesma velocidade da rolagem (no mínimo 80% de uma tela)
          end: () => `+=${Math.round(Math.max(window.innerHeight * 0.8, travel(desktop)))}`,
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      })
      tl.to(desktop, { y: () => -travel(desktop) }, 0)
      tl.to(phone, { y: () => -travel(phone) }, 0)
    })
    return () => mm.revert()
  }, [armed])

  // Outro idioma muda a altura dos textos acima do mockup: o ponto onde a cena prende muda junto
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(id)
  }, [i18n.resolvedLanguage])

  // A altura real só existe quando a imagem carrega: recalcula o percurso e o fim do pin
  const refresh = () => ScrollTrigger.refresh()

  return (
    <section ref={sceneRef} className="pb-12 lg:pb-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 xl:px-0">
        {/* Em telas baixas e largas (notebook com janela reduzida) a largura segue a altura disponível:
            a figura inteira (~0,645 da largura) precisa caber abaixo da navbar, com folga, enquanto está presa */}
        <figure
          ref={figureRef}
          role="img"
          aria-label={label}
          className="relative mx-auto pb-[10%] pr-[12%] sm:pb-[8%] sm:pr-[10%] short:max-w-[calc((100svh-7rem)*1.55)]"
        >
          {/* Destino da View Transition: o print do card cresce até aqui.
              Sombra em box-shadow (não filter): o conteúdo se move lá dentro a cada quadro */}
          {/* isolate: a moldura do Safari tem z-10; sem um contexto próprio ela passaria por cima do
              celular (antes o filter do drop-shadow criava esse contexto sem querer) */}
          <div
            data-morph-target
            className="isolate rounded-[1%/1.6%] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)]"
          >
            <Safari
              url={url}
              imageSrc={preview.desktop}
              fullSrc={armed ? preview.desktopFull : undefined}
              fullRef={desktopRef}
              onFullLoad={refresh}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            // Entra depois do zoom do navegador (0,6s), para não passar por baixo dele
            transition={{ ...baseTransition, delay: 0.6 }}
            className="absolute bottom-0 right-0 z-10 w-[26%] rounded-[16%/8%] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)] sm:w-[20%]"
          >
            <Iphone src={preview.mobile} fullSrc={armed ? preview.mobileFull : undefined} fullRef={phoneRef} onFullLoad={refresh} />
          </motion.div>
        </figure>
      </div>
    </section>
  )
}
