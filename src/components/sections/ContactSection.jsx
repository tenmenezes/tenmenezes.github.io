import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, Mail } from 'lucide-react'
import socialNetwork from '../../assets/illustrations/social-network.svg'
import { useDocumentTheme } from '../../hooks/useDocumentTheme'
import { fadeUp, baseTransition, staggerContainer } from '../../motionConfig'

import emailjs from '@emailjs/browser';
import ReCAPTCHA from 'react-google-recaptcha';
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

const labelClass = 'text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground'
const fieldClass =
  // No escuro, campo preenchido (digitado ou autopreenchido) fica no cinza do tema
  'w-full rounded-xl border border-border/70 bg-background/80 px-4 text-foreground transition-colors placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 dark:[&:not(:placeholder-shown)]:bg-muted'

export function ContactSection() {
  const { t, i18n } = useTranslation()
  const lang = i18n.resolvedLanguage

  const [form, setForm] = useState({
     name: '',
     email: '',
     project: '',
     company: '' // honeypot 
    })

  const [sent, setSent] = useState(false)
  // 'contact': nome e e-mail · 'message': a mensagem, o captcha e o envio
  const [step, setStep] = useState('contact')
  const messageRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const expand = reduceMotion ? { duration: 0 } : { duration: 0.55, ease: [0.65, 0, 0.35, 1] }
  const [captcha, setCaptcha] = useState(null)
  const recaptchaRef = useRef(null)

  // o widget remonta ao trocar de idioma, então o token anterior deixa de valer
  // O captcha do Google só tem tema claro ou escuro; acompanha o tema do site
  const captchaTheme = useDocumentTheme()

  // O widget normal tem 304px fixos e não cabe no card em telas de 320px: abaixo de 360px usa o
  // formato compacto oficial do Google (164px)
  const [captchaSize, setCaptchaSize] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 359px)').matches ? 'compact' : 'normal',
  )
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 359px)')
    const update = () => setCaptchaSize(mq.matches ? 'compact' : 'normal')
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  // Idioma ou tema novos remontam o widget, então a confirmação anterior deixa de valer
  useEffect(() => setCaptcha(null), [lang, captchaTheme, captchaSize])

  // O Google coloca a janela de desafio do widget direto no <body> e não a remove quando o widget
  // é desmontado; cada troca de idioma ou tema deixaria um iframe órfão para trás.
  // Layout effect: a limpeza roda antes de o widget novo se criar, então só os antigos saem.
  useLayoutEffect(
    () => () => {
      document.querySelectorAll('iframe[src*="/recaptcha/"][src*="bframe"]').forEach((frame) => {
        let el = frame
        while (el.parentElement && el.parentElement !== document.body) el = el.parentElement
        if (el.parentElement === document.body) el.remove()
      })
    },
    [lang, captchaTheme, captchaSize],
  )

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const lastSent = localStorage.getItem('lastSent')

  const serviceId = import.meta.env.VITE_SERVICE_ID
  const templateId = import.meta.env.VITE_TEMPLATE_ID
  const publicKey = import.meta.env.VITE_PUBLIC_KEY
  const captchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY

  // sem essas variáveis (ex.: rodando local sem .env) o envio não tem como funcionar
  const missingEnv = Object.entries({
    VITE_SERVICE_ID: serviceId,
    VITE_TEMPLATE_ID: templateId,
    VITE_PUBLIC_KEY: publicKey,
    VITE_RECAPTCHA_SITE_KEY: captchaSiteKey,
  })
    .filter(([, value]) => !value)
    .map(([name]) => name)

  const resetCaptcha = () => {
    recaptchaRef.current?.reset()
    setCaptcha(null)
  }

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.id]: e.target.value }))


  // Só abre a mensagem com nome e e-mail válidos, para o erro aparecer no campo certo
  const goToMessage = () => {
    if (!form.name.trim() || !form.email.trim()) {
      toast.info(t('contact.toast.fillAll'))
      document.getElementById(form.name.trim() ? 'email' : 'name')?.focus()
      return
    }
    if (!emailRegex.test(form.email)) {
      toast.error(t('contact.toast.invalidEmail'))
      document.getElementById('email')?.focus()
      return
    }
    setStep('message')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // honeypot
    if(form.company) return

    // Enter no nome ainda está na primeira etapa: avança em vez de enviar
    if(step === 'contact') {
      goToMessage()
      return
    }

    // validação básica
    if(!form.name || !form.email || !form.project) {
      toast.info(t('contact.toast.fillAll'))
      return
    }

    // email válido
    if(!emailRegex.test(form.email)) {
      toast.error(t('contact.toast.invalidEmail'))
      return
    }

    // validando mensagem
    if(form.project.length < 10) {
      toast.error(t('contact.toast.minLength'))
      return
    }

    // configuração do EmailJS / reCAPTCHA
    if(missingEnv.length) {
      console.error(`[Contato] Variáveis de ambiente ausentes: ${missingEnv.join(', ')}`)
      toast.error(t('contact.toast.notConfigured'))
      return
    }

    // Verificação de Captcha
    if(!captcha) {
      toast.warning(t('contact.toast.captcha'))
      return
    }

    const sendPromisse = emailjs.send(
        serviceId,
        templateId,
        {
          from_name: form.name,
          from_email: form.email,
          message: form.project,
          // token validado pelo EmailJS quando a verificação de reCAPTCHA está ativa no template
          'g-recaptcha-response': captcha,
        },
        publicKey
      )

      toast.promise(sendPromisse, {
        loading: t('contact.toast.loading'),
        success: () => {
          localStorage.setItem('lastsent', Date.now().toString())
          setSent(true)
          return t('contact.toast.success')
        },
        error: (err) => {
          // o EmailJS devolve { status, text } com o motivo real da falha
          console.error('[EmailJS]', err?.status, err?.text ?? err)
          // o token do reCAPTCHA é de uso único, então precisa ser renovado para tentar de novo
          resetCaptcha()
          return import.meta.env.DEV && err?.status
            ? `${t('contact.toast.error')} (${err.status}: ${err.text})`
            : t('contact.toast.error')
        }
      })
  }

  return (
    <section id="contact" className="border-b border-border/60 bg-muted/20">
      <motion.div
        className="mx-auto max-w-5xl px-4 py-14 sm:px-6 xl:px-0"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.25 }}
        variants={staggerContainer(0.12)}
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <motion.div
            className="space-y-2"
            variants={fadeUp}
            transition={baseTransition}
          >
            <p className="text-[0.7rem] uppercase tracking-[0.3em] text-muted-foreground">
              {t('contact.eyebrow')}
            </p>
            <h2 className="text-lg font-medium uppercase tracking-[0.2em] text-foreground">
              {t('contact.title')}
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {t('contact.description')}
            </p>
          </motion.div>
          <motion.div
            className="text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground"
            variants={fadeUp}
            transition={{ ...baseTransition, delay: 0.08 }}
          >
            <p>{t('contact.directEmail')}</p>
            <a
              href="mailto:yago.ten.menezes@outlook.com"
              // Em telas estreitas o endereço em caixa alta não cabe com o espaçamento largo
              className="mt-2 inline-flex max-w-full items-center gap-2 break-all rounded-xl border border-border/70 bg-background/60 px-4 py-3 font-medium tracking-[0.1em] text-foreground transition-colors sm:tracking-[0.25em] hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background"
            >
              <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              yago.ten.menezes@outlook.com
            </a>
          </motion.div>
        </div>

        <motion.div
          className="overflow-hidden rounded-3xl border border-border/70 bg-background/70 shadow-2xl"
          variants={fadeUp}
          transition={{ ...baseTransition, delay: 0.15 }}
        >
          {sent ? (
            <div className="px-6 py-14 text-center">
              <p className="text-[0.7rem] uppercase tracking-[0.3em] text-muted-foreground">
                {t('contact.sentEyebrow')}
              </p>
              <p className="mt-2 text-sm font-medium uppercase tracking-[0.2em] text-foreground">
                {t('contact.sentTitle')}
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
              {/* Lado esquerdo: o que fazer e em que etapa a pessoa está */}
              <div className="flex flex-col gap-3 border-b border-border/60 p-6 sm:p-8 md:border-b-0 md:border-r">
                <p className="text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground" aria-live="polite">
                  {t('contact.step', { current: step === 'contact' ? 1 : 2, total: 2 })}
                </p>
                <h3 className="text-xl font-medium tracking-tight text-foreground sm:text-2xl">
                  {t('contact.formTitle')}
                </h3>
                <p className="max-w-xs text-[0.8rem] leading-relaxed text-muted-foreground">
                  {t('contact.formDescription')}
                </p>

                {/* Quando o card cresce para a mensagem, o espaço que sobra à esquerda recebe a
                    ilustração (SVG animado em SMIL, só baixado nesta etapa). Fundo e linhas recoloridos em cinza para
                    seguir a paleta monocromática; no celular as colunas empilham e não sobra espaço.
                    Com movimento reduzido ela não aparece, já que a animação de um <img> não pausa. */}
                <AnimatePresence>
                  {step === 'message' && (
                    <motion.div
                      key="plane"
                      className="mt-auto hidden md:block motion-reduce:md:hidden"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { duration: 0.6, delay: reduceMotion ? 0 : 0.35 } }}
                      exit={{ opacity: 0, transition: { duration: 0.2 } }}
                    >
                      <img
                        src={socialNetwork}
                        alt=""
                        aria-hidden="true"
                        decoding="async"
                        className="pointer-events-none mx-auto aspect-square w-full max-w-[18rem]"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Lado direito: primeiro nome e e-mail; a mensagem só abre na segunda etapa */}
              <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-8">
                {/* Honeypot invisível pra prevenção de bots */}
                <input
                  type="text"
                  id="company"
                  value={form.company}
                  onChange={handleChange}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  style={{ display: 'none' }}
                />

                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <label htmlFor="name" className={labelClass}>
                      {t('contact.nameLabel')}
                    </label>
                    {/* O nome é o primeiro passo, então é o campo de maior peso */}
                    <input
                      id="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder={t('contact.namePlaceholder')}
                      autoComplete="name"
                      required
                      className={`${fieldClass} h-14 text-lg`}
                    />
                  </div>

                  <div className="flex items-end gap-3">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <label htmlFor="email" className={labelClass}>
                        {t('contact.emailLabel')}
                      </label>
                      <input
                        id="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && step === 'contact') {
                            e.preventDefault()
                            goToMessage()
                          }
                        }}
                        placeholder={t('contact.emailPlaceholder')}
                        autoComplete="email"
                        required
                        className={`${fieldClass} h-11 text-sm`}
                      />
                    </div>

                    <AnimatePresence initial={false}>
                      {step === 'contact' && (
                        <motion.button
                          key="next"
                          type="button"
                          onClick={goToMessage}
                          aria-label={t('contact.next')}
                          title={t('contact.next')}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          transition={{ duration: 0.2 }}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-foreground text-background transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                        >
                          <ArrowDown className="h-4 w-4" aria-hidden="true" />
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Segunda etapa: o card cresce suavemente para dar espaço à mensagem */}
                <AnimatePresence initial={false}>
                  {step === 'message' && (
                    <motion.div
                      key="message"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={expand}
                      onAnimationComplete={() => messageRef.current?.focus({ preventScroll: true })}
                      className="overflow-hidden"
                    >
                      <div className="space-y-5 pt-5">
                        <div className="space-y-1.5">
                          <label htmlFor="project" className={labelClass}>
                            {t('contact.projectLabel')}
                          </label>
                          <textarea
                            ref={messageRef}
                            id="project"
                            rows={6}
                            value={form.project}
                            onChange={handleChange}
                            placeholder={t('contact.projectPlaceholder')}
                            required
                            className={`${fieldClass} resize-y py-3 text-sm`}
                          />
                        </div>

                        {/* O captcha tem 304px fixos; a partir de lg ele divide a linha com o botão */}
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                          <div>
                            {/* sem sitekey o grecaptcha lança erro a cada re-render e derruba a página inteira */}
                            {captchaSiteKey ? (
                              // key força remontar o widget no idioma e tema escolhidos
                              <ReCAPTCHA
                                ref={recaptchaRef}
                                key={`${lang}-${captchaTheme}-${captchaSize}`}
                                theme={captchaTheme}
                                size={captchaSize}
                                hl={lang === 'en' ? 'en' : 'pt-BR'}
                                sitekey={captchaSiteKey}
                                onChange={(value) => setCaptcha(value)}
                                onExpired={() => setCaptcha(null)}
                              />
                            ) : (
                              import.meta.env.DEV && (
                                <p className="rounded-xl border border-dashed border-border/70 px-3 py-2 text-[0.7rem] text-muted-foreground">
                                  {t('contact.notConfigured', { vars: missingEnv.join(', ') })}
                                </p>
                              )
                            )}
                          </div>

                          <button
                            type="submit"
                            className="inline-flex items-center justify-center rounded-full border border-border bg-foreground px-6 py-3 text-[0.7rem] font-medium uppercase tracking-[0.25em] text-background shadow-sm transition-all hover:bg-background hover:text-foreground hover:shadow-xl"
                          >
                            {t('contact.submit')}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            </div>
          )}
        </motion.div>
      </motion.div>
    </section>
  )
}
