import { expect, test } from '@playwright/test'

const CRITICAL_ROUTES = [
  '/',
  '/en/',
  '/about/',
  '/cv/',
  '/case-studies/',
  '/case-studies/reeprov/',
  '/case-studies/cortex-aion/',
  '/case-studies/applied-ai-operations/',
  '/case-studies/halo-control/',
  '/case-studies/iris/',
  '/case-studies/opstwin/',
  '/photography/',
  '/photography/morocco/',
  '/services/integraciones-ia/',
] as const

const BANNED_COPY = [
  'Comentar o compartir este caso',
  'Discuss or share this case study',
  'buscando perfil de Applied AI',
  'hiring for an Applied AI',
  'Bajo el capó',
  'Under the hood',
] as const

test.describe('Portfolio cohesion & anti-slop invariants', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Cohesion audit runs on desktop & mobile Chromium.')

  for (const route of CRITICAL_ROUTES) {
    test(`${route} renders unified header/footer with zero layout or slop defects`, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(`console.error: ${m.text()}`)
      })

      const res = await page.goto(route, { waitUntil: 'domcontentloaded' })
      expect(res?.status() ?? 0).toBeLessThan(400)
      await page.waitForTimeout(250)

      const metrics = await page.evaluate((banned) => {
        const header = document.querySelector('[data-testid="site-header"]')
        const footer = document.querySelector('#footer')
        const h1 = document.querySelector('h1')
        const miniNav = document.querySelector('[data-case-study-mini-nav]')
        const headerRect = header?.getBoundingClientRect()
        const h1Rect = h1?.getBoundingClientRect()
        const miniNavRect = miniNav?.getBoundingClientRect()

        let miniNavOverlapsHeading = false
        if (miniNavRect && miniNavRect.height > 0) {
          for (const h2 of Array.from(document.querySelectorAll('h2'))) {
            const r = h2.getBoundingClientRect()
            if (r.height > 0 && r.top < miniNavRect.bottom - 2 && r.bottom > miniNavRect.top + 2) {
              miniNavOverlapsHeading = true
              break
            }
          }
        }

        const bodyText = document.body?.innerText || ''
        const foundBanned = banned.filter((phrase) => bodyText.includes(phrase))

        return {
          hasHeader: Boolean(header),
          headerPos: header ? getComputedStyle(header).position : null,
          hasFooter: Boolean(footer),
          hasGiantName: Boolean(footer?.querySelector('.footer__giant-name')),
          h1Collides: Boolean(headerRect && h1Rect && h1Rect.height > 0 && h1Rect.top < headerRect.bottom - 2),
          miniNavOverlapsHeading,
          foundBanned,
          overflowPx: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          brokenImages: Array.from(document.querySelectorAll('img'))
            .filter((img) => img.complete && img.naturalWidth === 0)
            .map((img) => img.getAttribute('src')),
        }
      }, [...BANNED_COPY])

      expect(metrics.hasHeader, 'missing site header').toBe(true)
      expect(metrics.headerPos, 'header must be fixed').toBe('fixed')
      expect(metrics.hasFooter, 'missing footer').toBe(true)
      expect(metrics.hasGiantName, 'footer must use monumental giant name').toBe(true)
      expect(metrics.overflowPx, 'horizontal overflow').toBeLessThanOrEqual(1)
      expect(metrics.h1Collides, 'h1 collides with header').toBe(false)
      expect(metrics.miniNavOverlapsHeading, 'mini-nav overlaps h2 heading').toBe(false)
      expect(metrics.foundBanned, 'banned AI-slop copy detected').toEqual([])
      expect(metrics.brokenImages, 'broken images').toEqual([])
      expect(errors, 'runtime console/page errors').toEqual([])
    })
  }
})
