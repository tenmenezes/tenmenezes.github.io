import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Barra fina sob a navbar que acompanha a leitura do artigo (target).
 * É um indicador de estado, não um efeito: continua com movimento reduzido.
 */
export function ReadingProgress({ targetRef, label }) {
  const barRef = useRef(null)

  useLayoutEffect(() => {
    const target = targetRef.current
    const bar = barRef.current
    if (!target || !bar) return

    const trigger = ScrollTrigger.create({
      trigger: target,
      start: 'top top+=64',
      end: 'bottom bottom',
      onUpdate: (self) => {
        gsap.set(bar, { scaleX: self.progress })
        bar.parentElement.setAttribute('aria-valuenow', String(Math.round(self.progress * 100)))
      },
    })
    return () => trigger.kill()
  }, [targetRef])

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      className="fixed inset-x-0 top-16 z-30 h-0.5 bg-transparent"
    >
      <div ref={barRef} className="h-full origin-left scale-x-0 bg-foreground/70" />
    </div>
  )
}
