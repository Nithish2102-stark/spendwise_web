import { Suspense, lazy, useEffect, useRef } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import SiteLayout from './components/layout/SiteLayout'
import useLenis from './hooks/useLenis'
import { getAnchorScrollPosition } from './hooks/useLenis'
import type { LenisScrollTo } from './hooks/useLenis'

const HomePage = lazy(() => import('./pages/HomePage'))
const DownloadPage = lazy(() => import('./pages/DownloadPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const LegalPage = lazy(() => import('./pages/LegalPage'))
const refreshHomeKey = 'spendwise-refresh-home-pending'
const navigationEntry = performance.getEntriesByType(
  'navigation',
)[0] as PerformanceNavigationTiming | undefined
const resetForReload =
  navigationEntry?.type === 'reload' ||
  sessionStorage.getItem(refreshHomeKey) === '1'

function ScrollManager({ scrollTo }: { scrollTo: LenisScrollTo }) {
  const { pathname, hash } = useLocation()
  const previousPathname = useRef<string | null>(null)

  useEffect(() => {
    const samePage = previousPathname.current === pathname
    previousPathname.current = pathname

    if (hash) {
      let frameId: number | null = null
      const scrollToHash = () => {
        const target = document.getElementById(hash.slice(1))
        if (!target) return false

        const immediate = window.matchMedia(
          '(prefers-reduced-motion: reduce)',
        ).matches
        frameId = requestAnimationFrame(() => {
          frameId = requestAnimationFrame(() => {
            if (target.isConnected) {
              scrollTo(getAnchorScrollPosition(target), { immediate })
            }
          })
        })
        return true
      }

      if (scrollToHash()) {
        return () => {
          if (frameId !== null) cancelAnimationFrame(frameId)
        }
      }

      const observer = new MutationObserver(() => {
        if (scrollToHash()) observer.disconnect()
      })
      observer.observe(document.body, { childList: true, subtree: true })
      return () => {
        observer.disconnect()
        if (frameId !== null) cancelAnimationFrame(frameId)
      }
    } else {
      const immediate =
        !samePage ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      scrollTo(0, { immediate })
    }
  }, [pathname, hash, scrollTo])

  return null
}

function AppRoutes() {
  const { pathname, hash } = useLocation()
  const scrollTo = useLenis({ resetOnInit: resetForReload })
  const reloadHandled = useRef(false)

  useEffect(() => {
    if (reloadHandled.current || !resetForReload) return
    reloadHandled.current = true

    if (pathname !== '/' || hash) {
      sessionStorage.setItem(refreshHomeKey, '1')
      window.location.replace('/')
      return
    }

    sessionStorage.removeItem(refreshHomeKey)
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    scrollTo(0, { immediate: true })
  }, [hash, pathname, scrollTo])

  return (
    <>
      <ScrollManager scrollTo={scrollTo} />
      <Suspense fallback={<div className="route-loading" role="status">Opening SpendWise…</div>}>
        <Routes>
          <Route element={<SiteLayout scrollTo={scrollTo} />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/download" element={<DownloadPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route
              path="/privacy-policy"
              element={<LegalPage document="privacy" />}
            />
            <Route path="/terms" element={<LegalPage document="terms" />} />
            <Route path="*" element={<LegalPage document="not-found" />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

export default App
