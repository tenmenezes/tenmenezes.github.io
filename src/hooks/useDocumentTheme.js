import { useEffect, useState } from 'react'

// Lê o tema aplicado no <html> (classe "dark") e acompanha as trocas feitas em qualquer lugar.
// useTheme guarda o estado por componente, então quem só precisa ler o tema usa este hook.
export function useDocumentTheme() {
  const read = () =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'dark' : 'light'

  const [theme, setTheme] = useState(read)

  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(read()))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    // A classe "dark" é aplicada por um efeito do useTheme (na Navbar), que roda antes deste
    // no primeiro carregamento; sem reler aqui, essa troca acontece antes do observer existir e se perde.
    setTheme(read())
    return () => observer.disconnect()
  }, [])

  return theme
}
