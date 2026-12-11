import { flushSync } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'

// Nome da View Transition do zoom entre o print do projeto e o mockup
export const MORPH_NAME = 'project-morph'

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Link que troca de rota dentro de uma View Transition: o print do projeto cresce até o mockup
 * da página nova (ou encolhe de volta até o card).
 *
 * Quem recebe o nome, e quando:
 * - estado antigo: só a origem, com estilo inline posto no clique. `morphSource="self"` usa o
 *   [data-morph] dentro do link (card, "próximo projeto"); `"page"` usa o [data-morph-target]
 *   da página atual (o mockup, ao voltar para a lista);
 * - estado novo: o [data-morph-target] da página nova, nomeado pelo CSS só enquanto <html> tem
 *   data-morphing. Fora da navegação nada tem nome, então nunca há nome repetido (o que aborta a
 *   transição) e a troca de tema, que também usa View Transition, não arrasta o mockup junto.
 *
 * O `viewTransition` do React Router só funciona com data routers; este app usa <BrowserRouter>,
 * então a transição é iniciada aqui. flushSync faz a rota nova (e o ScrollToTop, que é layout effect)
 * estar no DOM quando o navegador fotografa o estado novo.
 *
 * Sem suporte, com movimento reduzido ou com clique modificado (nova aba etc.), é um Link comum.
 */
export function TransitionLink({ to, state, onClick, morphSource = 'self', ...props }) {
  const navigate = useNavigate()

  const handleClick = (event) => {
    onClick?.(event)
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      typeof document.startViewTransition !== 'function' ||
      reducedMotion()
    ) {
      return
    }
    event.preventDefault()

    const root = document.documentElement
    const source =
      morphSource === 'page'
        ? document.querySelector('[data-morph-target]')
        : event.currentTarget.querySelector('[data-morph]')
    if (source) source.style.viewTransitionName = MORPH_NAME

    const transition = document.startViewTransition(() => {
      // A foto do estado antigo já foi tirada: a origem perde o nome e o destino passa a tê-lo
      if (source) source.style.viewTransitionName = ''
      if (source) root.dataset.morphing = ''
      flushSync(() => navigate(to, { state }))
    })
    transition.finished.finally(() => {
      delete root.dataset.morphing
    })
  }

  return <Link to={to} state={state} onClick={handleClick} {...props} />
}
