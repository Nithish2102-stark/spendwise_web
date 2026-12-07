import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { siteConfig } from '../../config/site'
import { getAnchorScrollPosition } from '../../hooks/useLenis'
import type { LenisScrollTo } from '../../hooks/useLenis'
import WhatsAppButton from './WhatsAppButton'

const navigation = [
  { label: 'Home', to: '/' },
  { label: 'Features', to: '/#features' },
  { label: 'About', to: '/#about' },
  { label: 'Contact', to: '/contact' },
]

const currentYear = new Date().getFullYear()

function Brand() {
  return (
    <Link aria-label="SpendWise home" className="wordmark" to="/">
      <img
        alt=""
        aria-hidden="true"
        className="wordmark-logo"
        height={44}
        src="/images/spendwise-logo.png"
        width={44}
      />
      <span>SPENDWISE</span>
    </Link>
  )
}

function SiteHeader({ scrollTo }: { scrollTo: LenisScrollTo }) {
  const [scrolled, setScrolled] = useState(false)
  const menuToggleRef = useRef<HTMLButtonElement>(null)
  const [menuState, setMenuState] = useState<{
    locationKey: string
    open: boolean
  } | null>(null)
  const reduceMotion = useReducedMotion()
  const location = useLocation()
  const menuOpen =
    menuState?.locationKey === location.key && menuState.open

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 24)
    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })
    return () => window.removeEventListener('scroll', updateScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setMenuState({ locationKey: location.key, open: false })
      menuToggleRef.current?.focus()
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [location.key, menuOpen])

  const handleNavigationClick = (
    event: MouseEvent<HTMLAnchorElement>,
    to: string,
  ) => {
    const immediate = reduceMotion ?? false

    if (to === '/' && location.pathname === '/' && !location.hash) {
      event.preventDefault()
      scrollTo(0, { immediate })
      return
    }

    if (to === '/contact' && location.pathname === '/contact') {
      event.preventDefault()
      scrollTo(0, { immediate })
      return
    }

    if (
      to.startsWith('/#') &&
      location.pathname === '/' &&
      location.hash === to.slice(1)
    ) {
      const target = document.getElementById(to.slice(2))
      if (!target) return

      event.preventDefault()
      scrollTo(getAnchorScrollPosition(target), { immediate })
    }
  }

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="nav-wrap">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              key={item.label}
              onClick={(event) => handleNavigationClick(event, item.to)}
              to={item.to}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Link className="nav-action" to="/download">
          Get SpendWise <ArrowUpRight size={14} />
        </Link>
        <button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="menu-toggle"
          ref={menuToggleRef}
          onClick={() =>
            setMenuState({ locationKey: location.key, open: !menuOpen })
          }
          type="button"
        >
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            animate={{ opacity: 1, y: 0 }}
            aria-label="Mobile navigation"
            className="mobile-nav"
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
          >
            {navigation.map((item) => (
              <Link
                key={item.label}
                onClick={(event) => {
                  handleNavigationClick(event, item.to)
                  setMenuState({ locationKey: location.key, open: false })
                }}
                to={item.to}
              >
                {item.label}
              </Link>
            ))}
            <Link
              onClick={() =>
                setMenuState({ locationKey: location.key, open: false })
              }
              to="/download"
            >
              Download SpendWise
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Brand />
          <p>{siteConfig.tagline}</p>
        </div>
        <nav className="footer-nav" aria-label="Footer navigation">
          <Link to="/">Home</Link>
          <Link to="/#features">Features</Link>
          <Link to="/download">Download</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
        </nav>
      </div>
      <div className="footer-bottom">
        <p>© {currentYear} SpendWise. All rights reserved.</p>
        <p>Made for a more mindful relationship with money.</p>
      </div>
    </footer>
  )
}

export default function SiteLayout({
  scrollTo,
}: {
  scrollTo: LenisScrollTo
}) {
  return (
    <div className="site-shell">
      <SiteHeader scrollTo={scrollTo} />
      <Outlet />
      <SiteFooter />
      <WhatsAppButton />
    </div>
  )
}
