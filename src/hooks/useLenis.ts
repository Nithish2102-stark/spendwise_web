import { useCallback, useEffect, useRef } from 'react'
import type Lenis from 'lenis'
import type { ScrollToOptions } from 'lenis'

export type LenisScrollTo = (
  target: number | string | Element,
  options?: ScrollToOptions,
) => void

export function getAnchorScrollPosition(target: Element) {
  const rootStyle = window.getComputedStyle(document.documentElement)
  const targetStyle = window.getComputedStyle(target)
  const scrollPadding = Number.parseFloat(rootStyle.scrollPaddingTop) || 0
  const scrollMargin = Number.parseFloat(targetStyle.scrollMarginTop) || 0

  return Math.max(
    0,
    window.scrollY +
      target.getBoundingClientRect().top -
      scrollPadding +
      scrollMargin,
  )
}

export default function useLenis({ resetOnInit = false }: { resetOnInit?: boolean } = {}) {
  const lenisRef = useRef<Lenis | null>(null)
  const refreshScrollTriggerRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (prefersReducedMotion) return

    let disposed = false
    let cleanup = () => {}

    void Promise.all([
      import('lenis'),
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]).then(([lenisModule, gsapModule, scrollTriggerModule]) => {
      if (disposed) return

      const { gsap } = gsapModule
      const { ScrollTrigger } = scrollTriggerModule
      gsap.registerPlugin(ScrollTrigger)
      refreshScrollTriggerRef.current = () => ScrollTrigger.refresh()

      const lenis = new lenisModule.default({
        autoRaf: false,
        lerp: 0.085,
        smoothWheel: true,
        wheelMultiplier: 0.85,
      })

      const update = (time: number) => lenis.raf(time * 1000)
      const unsubscribe = lenis.on('scroll', ScrollTrigger.update)
      lenisRef.current = lenis
      gsap.ticker.add(update)
      if (resetOnInit) {
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
        lenis.resize()
        lenis.scrollTo(0, { immediate: true })
      }
      ScrollTrigger.refresh()

      cleanup = () => {
        unsubscribe()
        gsap.ticker.remove(update)
        refreshScrollTriggerRef.current = null
        if (lenisRef.current === lenis) lenisRef.current = null
        lenis.destroy()
      }
    }).catch((error: unknown) => {
      if (!disposed) {
        console.error('Failed to initialize Lenis smooth scrolling.', error)
      }
    })

    return () => {
      disposed = true
      cleanup()
    }
  }, [resetOnInit])

  return useCallback(
    (target: number | string | Element, options: ScrollToOptions = {}) => {
      if (lenisRef.current) {
        lenisRef.current.resize()
        refreshScrollTriggerRef.current?.()
        lenisRef.current.scrollTo(target, options)
        return
      }

      const behavior: ScrollBehavior = options.immediate ? 'auto' : 'smooth'
      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior })
      } else if (typeof target === 'string') {
        document.querySelector(target)?.scrollIntoView({ behavior })
      } else {
        target.scrollIntoView({ behavior })
      }
    },
    [],
  )
}
