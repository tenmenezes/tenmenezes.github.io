import { cn } from "@/lib/utils"

/**
 * Fundo de pontos em CSS puro (radial-gradient repetido), com a mesma API e aparência
 * do DotPattern do Magic UI.
 *
 * A versão original desenhava cada ponto como um <motion.circle>: ~2.000 componentes num
 * cabeçalho de 1440px, montados num efeito logo após a renderização. Era o trabalho que
 * travava a View Transition entre a lista e a página do projeto. Nenhum uso ligava o brilho
 * (glow), então os pontos nunca se moviam: um gradiente faz o mesmo sem custo de JavaScript.
 *
 * A cor vem de currentColor, então classes como text-neutral-700/70 continuam funcionando.
 */
export function DotPattern({
  width = 16,
  height = 16,
  x = 0,
  y = 0,
  cx = 1,
  cy = 1,
  cr = 1,
  className,
  style,
  ...props
}) {
  // O centro do ponto fica afastado da borda da célula para ele não ser cortado,
  // e a posição do fundo compensa esse afastamento
  const pad = cr + 0.5

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full text-neutral-400/80",
        className
      )}
      style={{
        backgroundImage: `radial-gradient(circle at ${pad}px ${pad}px, currentColor ${cr}px, transparent ${cr + 0.6}px)`,
        backgroundSize: `${width}px ${height}px`,
        backgroundPosition: `${x + cx - pad}px ${y + cy - pad}px`,
        ...style,
      }}
      {...props}
    />
  )
}
