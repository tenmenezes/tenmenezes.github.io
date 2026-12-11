import { useLayoutEffect, useRef } from 'react'
import { animate, splitText, stagger } from 'animejs'
import { useReducedMotion } from 'framer-motion'

/**
 * Assinatura de movimento do site: as palavras do título sobem de dentro de uma máscara,
 * o mesmo gesto do cargo na Trajetória. Uma vez, na entrada da página.
 * Com movimento reduzido o título simplesmente está lá.
 *
 * O texto precisa ser uma string fixa por montagem (use key para trocar de idioma),
 * porque o anime.js reescreve o conteúdo em spans.
 */
export function RevealTitle({ as: Tag = 'h1', children, className = '', delay = 0 }) {
  const ref = useRef(null)
  const reduceMotion = useReducedMotion()

  useLayoutEffect(() => {
    if (reduceMotion || !ref.current) return
    const split = splitText(ref.current, { words: { wrap: 'clip' }, accessible: true })
    const animation = animate(split.words, {
      y: ['105%', '0%'],
      duration: 900,
      ease: 'outExpo',
      delay: stagger(60, { start: delay }),
    })
    return () => {
      animation.revert()
      split.revert()
    }
  }, [reduceMotion, children, delay])

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}
