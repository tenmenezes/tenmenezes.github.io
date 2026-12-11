import { techIcons } from '../../data/techIcons'

// Ícone de tecnologia. Por padrão em uma cor só (currentColor);
// com brand, nas cores originais da marca (só onde a superfície é clara o bastante para elas).
export function TechIcon({ name, className = 'h-5 w-5', brand = false }) {
  const icon = techIcons[name]
  if (!icon) return null
  const source = brand && icon.color ? icon.color : icon

  return (
    <svg
      viewBox={source.viewBox}
      className={className}
      fill={source === icon ? 'currentColor' : undefined}
      role="img"
      aria-label={icon.label}
      dangerouslySetInnerHTML={{ __html: source.markup }}
    />
  )
}

export const techLabel = (name) => techIcons[name]?.label ?? name
