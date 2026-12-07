# SPENDWISE Final QA Report

**Inspection date:** 2026-12-08
**Release assessment:** **READY FOR FINAL VISUAL APPROVAL** — the inspected routes and interactions are stable at the tested sizes. Production contact delivery and the app download remain unavailable until verified service details are configured.

## A. Scope and environment

- Tested the existing React/Vite website without replacing its design or features.
- Browser checks used Playwright with installed Google Chrome 158.0.8127.108.
- Tested desktop at **1440 × 900** and mobile at **390 × 844**.
- Checked `/`, `/download`, `/contact`, `/privacy-policy`, and `/terms`, including direct navigation and refresh.
- Reviewed Lenis/GSAP synchronization, the scroll-based product story, reduced-motion behavior, mobile navigation, contact form, footer links, and route history.

## B. Defects found and fixes

| Finding | Fix | Retest |
|---|---|---|
| Features hash navigation applied both the site's 96px CSS scroll padding and an additional `-80px` Lenis offset, leaving the section 176px below its intended position. | Removed the duplicate offset; CSS `scroll-padding-top: 6rem` remains the single source of anchor spacing in [src/App.tsx](./src/App.tsx). | Features settled at the intended 96px position. Browser back/forward navigation also worked. |
| The mobile navigation did not close with Escape or return keyboard focus to its toggle. | Added Escape handling, listener cleanup, and focus restoration in [src/components/layout/SiteLayout.tsx](./src/components/layout/SiteLayout.tsx). | Escape closed the menu and restored focus; selecting a route also closed it. |
| Earlier audit findings included Lenis/GSAP lifecycle cleanup and scroll coordination, product-story observer scope and redundant updates, chart bar/label mismatch, and a simulated contact-form success despite no configured delivery service. | Cleaned up Lenis subscriptions and animation-frame lifecycle; scoped product-story observation; aligned chart data and labels; made contact submission configurable and kept the disconnected state truthful. Related files include [src/hooks/useLenis.ts](./src/hooks/useLenis.ts), [src/components/sections/ProductStory.tsx](./src/components/sections/ProductStory.tsx), [src/pages/HomePage.tsx](./src/pages/HomePage.tsx), and [src/pages/ContactPage.tsx](./src/pages/ContactPage.tsx). | Rechecked scroll-story transitions, reduced motion, chart rendering, and form validation/disconnected messaging. No browser errors or failed requests were recorded. |

The existing reveal hook already uses `gsap.context()` and reverts on unmount; it was reviewed and retained. The product showcase keeps its sticky desktop storytelling and non-sticky mobile layout.

## C. Functional and animation checks

- All five routes loaded directly and after refresh with HTTP 200.
- Hero download CTA, header logo, and all six footer links navigated to their expected destinations.
- The mobile menu opened, closed with Escape, returned focus, and closed after route selection.
- Features anchor alignment and browser back/forward behavior passed.
- Product-story labels transitioned in both scroll directions; the visual remained sticky on desktop and flowed normally on mobile.
- Under reduced-motion emulation, the hero heading and artwork remained visible.
- Empty and invalid contact-form submissions showed validation feedback. A valid-looking submission stayed local and accurately indicated that no email service is connected; no false success was shown.
- Download remained unavailable because no verified APK is configured. Privacy and Terms pages displayed their draft notices.

## D. Responsive and visual checks

- No horizontal overflow was detected on any tested route at either viewport.
- Desktop and mobile navigation, hero, product showcase, and contact form rendered without clipping in the inspected captures.
- The mobile product showcase remained in normal document flow rather than trapping the scroll position.
- Contact and showcase screenshots were visually inspected after animations settled.
- All nine screenshot files were verified at their expected viewport dimensions. The full-page desktop contact capture is taller than the viewport by design.

## E. Build, tests, and runtime verification

- `npm run build` — **passed**.
- `npm run lint` — **passed**.
- `npm test` — **passed, 3/3 tests**.
- Standalone runtime validation — **8/8 assertions passed**, including build, lint, test-process exit, and all five route probes. The validator could not parse the Node test count; the direct `npm test` output confirmed all three tests passed.
- Browser console/page errors — **none recorded**.
- Failed network requests — **none recorded**.

The production build emitted a 416.41 kB main JavaScript chunk (137.02 kB gzip); route-specific chunks are split out. No CPU/memory profiling or Lighthouse run was performed.

## F. Screenshots

Captured in [`qa-output/screenshots/`](./qa-output/screenshots/):

### Desktop — 1440 × 900

![Desktop homepage, initial view](./qa-output/screenshots/desktop-home-initial.png)

![Desktop homepage, scrolled view](./qa-output/screenshots/desktop-home-scrolled.png)

![Desktop product showcase](./qa-output/screenshots/desktop-product-showcase.png)

![Desktop contact page](./qa-output/screenshots/desktop-contact.png)

### Mobile — 390 × 844

![Mobile homepage, initial view](./qa-output/screenshots/mobile-home-initial.png)

![Mobile homepage, scrolled view](./qa-output/screenshots/mobile-home-scrolled.png)

![Mobile navigation](./qa-output/screenshots/mobile-navigation.png)

![Mobile product showcase](./qa-output/screenshots/mobile-product-showcase.png)

![Mobile contact page](./qa-output/screenshots/mobile-contact.png)

## G. Remaining limitations

- No verified APK/download URL is configured; download delivery and installation were not testable.
- No contact endpoint or verified contact email is configured. Server-side delivery, success/failure responses, and sending-state behavior against a real service were not testable.
- `VITE_SITE_URL` is unset, so the build skipped absolute sitemap generation. Set the verified production origin before release.
- Privacy and Terms content is marked as draft and requires legal/content approval.
- A formal WCAG contrast audit, automated accessibility scan, Lighthouse run, and CPU/memory profiling were not performed.
- The final screenshot sweep covered 1440px desktop and 390px mobile; intermediate viewport sizes were not recaptured in this final pass.

## H. Final assessment

**READY FOR FINAL VISUAL APPROVAL.** The inspected application behavior, navigation, animation lifecycle, route loading, and tested responsive layouts passed. Production release still requires verified download and contact-service configuration, a production site URL for sitemap generation, and approval of draft legal content.
