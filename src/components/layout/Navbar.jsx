import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useTheme } from '../../hooks/useTheme'
import { Button } from '../ui/Button'
import { fadeUp, baseTransition, staggerContainer } from '../../motionConfig'
import { AnimatedNavLink } from '../ui/AnimatedNavLink'
import { AnimatedThemeToggler } from '../ui/animated-theme-toggler'
import profileImg from '../../assets/perfil.jpeg'

const navLinks = [
  { to: '/', labelKey: 'nav.home' },
  { to: '/projects', labelKey: 'nav.projects' },
  { to: '/blog', labelKey: 'nav.blog' },
  { to: '/#contact', labelKey: 'nav.contact' },
]

export function Navbar() {
  const { isDark, setIsDark } = useTheme()
  const { t, i18n } = useTranslation()
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const lang = i18n.resolvedLanguage
  const toggleLanguage = () => i18n.changeLanguage(lang === 'pt' ? 'en' : 'pt')

  return (
    <motion.header
      className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl"
      initial="hidden"
      animate="visible"
      variants={staggerContainer(0.06)}
    >
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6 xl:px-0">
        {/* Logo */}
        <motion.div variants={fadeUp} transition={baseTransition}>
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border/60 bg-muted">
              <img
                src={profileImg}
                alt={t('common.profilePhoto')}
                className="h-full w-full object-cover scale-125"
                loading="eager"
                decoding="async"
              />
            </div>
            <div className="flex flex-col whitespace-nowrap text-xs uppercase tracking-[0.25em] text-muted-foreground">
              <span className="leading-none">Ten Menezes</span>
              <span className="leading-none text-foreground">{t('nav.portfolio')}</span>
            </div>
          </Link>
        </motion.div>

        {/* Desktop Nav */}
        {/* Navegação completa só a partir de lg: entre 768 e 1023px ela não cabe ao lado do logo e das
            ações (o logo quebrava em três linhas), então até lá vale o menu hambúrguer */}
        <nav className="hidden items-center gap-6 lg:flex">
          {navLinks.map(({ to, labelKey }, index) => (
            <motion.div
              key={to}
              variants={fadeUp}
              transition={{ ...baseTransition, delay: 0.04 * (index + 1) }}
            >
              <AnimatedNavLink to={to} isActive={pathname === to}>
                {t(labelKey)}
              </AnimatedNavLink>
            </motion.div>
          ))}
        </nav>

        {/* Actions */}
        <motion.div
          className="flex items-center gap-2"
          variants={fadeUp}
          transition={{ ...baseTransition, delay: 0.2 }}
        >
          {/* Troca de tema com revelação circular a partir do botão (Magic UI) */}
          <AnimatedThemeToggler
            theme={isDark ? 'dark' : 'light'}
            onThemeChange={(next) => setIsDark(next === 'dark')}
            duration={550}
            aria-label={isDark ? t('nav.themeToLight') : t('nav.themeToDark')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-background/60 backdrop-blur-sm transition-colors hover:bg-accent hover:text-accent-foreground [&_svg]:h-4 [&_svg]:w-4"
          />

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleLanguage}
            aria-label={t('nav.switchLanguage')}
          >
            <motion.span
              key={lang}
              className="text-[0.6rem] font-medium uppercase tracking-[0.15em]"
              initial={{ opacity: 0, rotate: -90, y: -4 }}
              animate={{ opacity: 1, rotate: 0, y: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              {lang}
            </motion.span>
          </Button>

          <Link
            to="/#contact"
            className="hidden rounded-xl border border-border/70 bg-background/60 px-3 py-3 text-[0.65rem] font-medium uppercase tracking-[0.25em] transition-colors hover:bg-foreground hover:text-background lg:inline-flex"
          >
            {t('nav.letsTalk')}
          </Link>

          {/* Mobile hamburger */}
          <button
            className="flex h-9 w-9 items-center justify-center lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={mobileOpen}
          >
            <motion.span
              key={mobileOpen ? 'close' : 'menu'}
              initial={{ opacity: 0, rotate: -90, y: -4 }}
              animate={{ opacity: 1, rotate: 0, y: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </motion.span>
          </button>
        </motion.div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            style={{ overflow: 'hidden' }}
            className="border-t border-border/60 bg-background/95 backdrop-blur-xl lg:hidden"
          >
            <nav className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-4 sm:px-6">
              {navLinks.map(({ to, labelKey }, index) => (
                <motion.div
                  key={to}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link
                    to={to}
                    onClick={() => setMobileOpen(false)}
                    className={`block py-2 text-xs uppercase tracking-[0.25em] transition-colors hover:text-foreground ${pathname === to ? 'text-foreground' : 'text-muted-foreground'
                      }`}
                  >
                    {t(labelKey)}
                  </Link>
                </motion.div>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
