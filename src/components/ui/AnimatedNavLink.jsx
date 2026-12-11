import { Link } from 'react-router-dom'

export function AnimatedNavLink({
  to,
  children,
  isActive = false,
  className = '',
  onClick,
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      className={`group relative inline-flex items-center text-xs font-medium uppercase tracking-[0.25em] transition-colors ${
        isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
      } ${className}`}
    >
      <span
        className={`pointer-events-none absolute left-0 top-[1.5em] h-[0.05em] w-full bg-current content-[''] origin-right transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
          isActive ? 'scale-x-100 origin-left' : 'scale-x-0 group-hover:scale-x-100 group-hover:origin-left'
        }`}
      />

      <span>{children}</span>
    </Link>
  )
}
