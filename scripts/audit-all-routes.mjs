import { chromium } from '@playwright/test'

const BASE_URL = process.env.AUDIT_BASE_URL || 'http://localhost:3000'
const ROUTES = [
  '/',
  '/en',
  '/about',
  '/cv',
  '/technical',
  '/creative',
  '/case-studies',
  '/case-studies/reeprov',
  '/case-studies/cortex-aion',
  '/case-studies/applied-ai-operations',
  '/case-studies/halo-control',
  '/case-studies/iris',
  '/case-studies/opstwin',
  '/case-studies/demandos',
  '/case-studies/remoria',
  '/case-studies/ai-sports',
  '/case-studies/searchsignal',
  '/case-studies/bi-notebook-lab',
  '/case-studies/local-ai-coding-agent',
  '/apps',
  '/apps/overflow',
  '/photography',
  '/photography/morocco',
  '/visuals',
  '/services/prototipos-producto-ia',
  '/services/automatizacion-creativa',
  '/services/integraciones-ia',
  '/services/sistemas-de-marca',
  '/privacy',
  '/terms',
]

const browser = await chromium.launch({ channel: 'chrome' })
const issues = []

for (const route of ROUTES) {
  for (const vp of [{ name: 'desktop', width: 1440, height: 900 }, { name: 'mobile', width: 390, height: 844 }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } })
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`console.error: ${m.text()}`) })

    try {
      const res = await page.goto(`${BASE_URL}${route}`, { waitUntil: 'domcontentloaded', timeout: 20000 })
      await page.waitForTimeout(300)
      const status = res?.status() ?? 0
      const check = await page.evaluate(() => {
        const header = document.querySelector('[data-testid="site-header"]')
        const footer = document.querySelector('#footer')
        const h1 = document.querySelector('h1')
        const miniNav = document.querySelector('[data-case-study-mini-nav]')
        const headerRect = header?.getBoundingClientRect()
        const h1Rect = h1?.getBoundingClientRect()
        const miniNavRect = miniNav?.getBoundingClientRect()

        // Check if mini-nav overlaps any h2 heading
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

        // Check for banned AI-slop / aspirant copy
        const bodyText = document.body?.innerText || ''
        const bannedPhrases = [
          'Comentar o compartir este caso',
          'Discuss or share this case study',
          'buscando perfil de Applied AI',
          'hiring for an Applied AI',
          'Bajo el capó',
          'Under the hood',
        ]
        const foundBanned = bannedPhrases.filter((phrase) => bodyText.includes(phrase))

        return {
          hasHeader: Boolean(header),
          headerPos: header ? getComputedStyle(header).position : null,
          hasFooter: Boolean(footer),
          hasGiantName: Boolean(footer?.querySelector('.footer__giant-name')),
          h1Collides: Boolean(headerRect && h1Rect && h1Rect.height > 0 && h1Rect.top < headerRect.bottom - 2),
          miniNavOverlapsHeading,
          foundBanned,
          overflowPx: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          brokenImages: Array.from(document.querySelectorAll('img')).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute('src')),
        }
      })

      const problems = []
      if (status >= 400) problems.push(`HTTP ${status}`)
      if (!check.hasHeader) problems.push('MISSING HEADER')
      if (check.hasHeader && check.headerPos !== 'fixed') problems.push(`header position=${check.headerPos}`)
      if (!check.hasFooter) problems.push('MISSING FOOTER')
      if (check.hasFooter && !check.hasGiantName) problems.push('FOOTER NOT UNIFIED')
      if (check.overflowPx > 1) problems.push(`overflow +${check.overflowPx}px`)
      if (check.h1Collides) problems.push('H1 COLLIDES WITH HEADER')
      if (check.miniNavOverlapsHeading) problems.push('MINI-NAV OVERLAPS H2 HEADING')
      if (check.foundBanned.length) problems.push(`bannedCopy: ${check.foundBanned.join(', ')}`)
      if (check.brokenImages.length) problems.push(`brokenImages: ${check.brokenImages.join(', ')}`)
      if (errors.length) problems.push(`errors: ${errors.join(' | ')}`)

      if (problems.length) issues.push({ route, vp: vp.name, problems })
    } catch (e) {
      issues.push({ route, vp: vp.name, problems: [`exception: ${e.message}`] })
    }
    await ctx.close()
  }
}

await browser.close()
console.log(`Audited ${ROUTES.length} routes x 2 viewports = ${ROUTES.length * 2} checks. Issues found: ${issues.length}`)
if (issues.length) {
  console.error(JSON.stringify(issues, null, 2))
  process.exit(1)
}
