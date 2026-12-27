import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const stage = (page: Page) => page.locator('[data-architecture-stage]')
const domain = (page: Page, id: string) => page.locator(`#domain-${id}`)

/** Headless browsers draw WebGL in software, which the site refuses on purpose. */
const allowSoftwareWebGL = (page: Page) =>
  page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: object) {
      return original.call(this, type as 'webgl2', options ? { ...options, failIfMajorPerformanceCaveat: false } : options)
    } as typeof original
  })

const collectErrors = (page: Page) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  return errors
}

const locales = [
  { path: '/', cv: '/cv/', role: 'ingeniero de IA aplicada', menu: 'Menú' },
  { path: '/en/', cv: '/en/cv/', role: 'Applied AI Engineer', menu: 'Menu' },
]

test.describe('living architecture', () => {
  for (const { path, role } of locales) {
    test(`${path} states who, shows six domains and their systems`, async ({ page }) => {
      const errors = collectErrors(page)
      await page.goto(path)
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('h1')).toContainText(role)
      await expect(page.locator('details[id^="domain-"]')).toHaveCount(6)
      const systems = await page.locator('details[id^="domain-"]').evaluateAll((items) =>
        items.map((item) => item.querySelectorAll('a[href^="https://github.com"], a[href*="/case-studies/"]').length))
      expect(Math.min(...systems)).toBeGreaterThan(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
      expect(errors).toEqual([])
    })
  }

  test('one domain opens at a time and moves the focus of the structure', async ({ page }) => {
    await page.goto('/en/')
    await domain(page, 'agents').locator('summary').click()
    await expect(domain(page, 'agents')).toHaveAttribute('open', '')
    await expect(domain(page, 'data')).not.toHaveAttribute('open', '')
    await expect(stage(page)).toHaveAttribute('data-focus', 'agents')
  })

  test('the ledger works with the keyboard alone', async ({ page }) => {
    await page.goto('/en/', { waitUntil: 'networkidle' })
    await domain(page, 'reliability').locator('summary').focus()
    await page.keyboard.press('Enter')
    await expect(domain(page, 'reliability')).toHaveAttribute('open', '')
    await page.mouse.move(0, 0)
    await expect(stage(page)).toHaveAttribute('data-focus', 'reliability')
    const relation = domain(page, 'reliability').locator('a[href^="#domain-"]').first()
    const target = (await relation.getAttribute('href'))!
    await relation.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator(target)).toHaveAttribute('open', '')
  })

  test('a domain link opens the matching domain', async ({ page }) => {
    await page.goto('/en/#domain-automation')
    await expect(domain(page, 'automation')).toHaveAttribute('open', '')
    await expect(domain(page, 'automation')).toBeInViewport()
  })

  test('selecting a level in the drawing opens its domain', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 1000, 'Callouts for every level need the wide layout')
    await page.goto('/en/')
    await stage(page).getByText('Decision Intelligence').hover()
    await expect(stage(page)).toHaveAttribute('data-focus', 'decision')
    await stage(page).getByText('Decision Intelligence').click()
    await expect(domain(page, 'decision')).toHaveAttribute('open', '')
  })

  test('reduced motion never starts WebGL', async ({ page }) => {
    await allowSoftwareWebGL(page)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const scripts: string[] = []
    page.on('request', (request) => { if (request.resourceType() === 'script') scripts.push(request.url()) })
    await page.goto('/en/')
    await page.waitForLoadState('networkidle')
    const before = scripts.length
    await page.waitForTimeout(3000)
    await expect(stage(page)).toHaveAttribute('data-renderer', 'svg')
    expect(scripts.length).toBe(before)
    await expect(stage(page).locator('svg').first()).toBeVisible()
  })

  test('WebGL takes over when it is available and can be paused', async ({ page }) => {
    await allowSoftwareWebGL(page)
    await page.goto('/en/')
    await stage(page).scrollIntoViewIfNeeded()
    await expect(stage(page)).toHaveAttribute('data-renderer', 'webgl', { timeout: 15_000 })
    await page.getByRole('button', { name: 'Pause motion' }).click()
    await expect(page.getByRole('button', { name: 'Resume motion' })).toBeVisible()
  })

  test('choosing a domain moves the view in, hovering does not', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 1000, 'On narrow screens the panel has its own framed drawing')
    await page.goto('/en/', { waitUntil: 'networkidle' })
    await stage(page).getByText('Agentic AI').hover()
    await expect(stage(page)).toHaveAttribute('data-focus', 'agents')
    await expect(stage(page)).not.toHaveAttribute('data-framed')
    await stage(page).getByText('Agentic AI').click()
    await expect(stage(page)).toHaveAttribute('data-framed', 'agents')
    await domain(page, 'reliability').locator('summary').click()
    await expect(stage(page)).not.toHaveAttribute('data-framed')
  })

  test('the drawing covers a lost WebGL context and the scene returns after it', async ({ page }) => {
    await allowSoftwareWebGL(page)
    await page.goto('/en/')
    await stage(page).scrollIntoViewIfNeeded()
    await expect(stage(page)).toHaveAttribute('data-renderer', 'webgl', { timeout: 15_000 })
    const lose = await stage(page).locator('canvas').evaluateHandle((canvas: HTMLCanvasElement) =>
      canvas.getContext('webgl2')!.getExtension('WEBGL_lose_context')!)
    await lose.evaluate((extension) => extension.loseContext())
    await expect(stage(page)).toHaveAttribute('data-renderer', 'svg')
    await lose.evaluate((extension) => extension.restoreContext())
    await expect(stage(page)).toHaveAttribute('data-renderer', 'webgl', { timeout: 15_000 })
  })

  test('the drawing remains when WebGL is missing', async ({ page }) => {
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext
    })
    const failures = collectErrors(page)
    await page.goto('/en/')
    await page.waitForTimeout(3000)
    await expect(stage(page)).toHaveAttribute('data-renderer', 'svg')
    await domain(page, 'decision').locator('summary').click()
    await expect(stage(page)).toHaveAttribute('data-focus', 'decision')
    expect(failures).toEqual([])
  })

  test('every internal link on the home page resolves', async ({ page, request }) => {
    for (const { path } of locales) {
      await page.goto(path)
      const links = await page.locator('a[href^="/"], a[href^="#"]').evaluateAll((anchors) =>
        [...new Set(anchors.map((anchor) => (anchor as HTMLAnchorElement).href))])
      for (const link of links) {
        const url = new URL(link)
        expect((await request.get(url.pathname)).status(), url.pathname).toBe(200)
        if (url.hash && url.pathname === path) await expect(page.locator(url.hash), link).toHaveCount(1)
      }
    }
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('identity, domains, systems and CV stay readable', async ({ page }) => {
    await page.goto('/en/')
    await expect(page.locator('h1')).toBeVisible()
    await expect(stage(page).locator('svg').first()).toBeVisible()
    await domain(page, 'agents').locator('summary').click()
    await expect(domain(page, 'agents').getByText('How it works')).toBeVisible()
    await page.goto('/en/cv/')
    await expect(page.locator('#cv-systems')).toBeVisible()
  })
})

test.describe('navigation and CV', () => {
  for (const { path, cv, menu } of locales) {
    test(`${path} reaches the CV in one step and every section from the header`, async ({ page }) => {
      await page.goto(path)
      const header = page.getByTestId('site-header')
      await expect(header.locator(`a[href="${cv}"]:visible`)).toHaveCount(1)
      const compact = header.getByRole('button', { name: menu, exact: true })
      if (await compact.isVisible()) {
        await compact.click()
        await expect(page.locator('#site-menu')).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(page.locator('#site-menu')).toBeHidden()
        await expect(compact).toBeFocused()
        await compact.click()
        await page.locator('#site-menu a[href$="#work"]').click()
        await expect(page.locator('#site-menu')).toBeHidden()
      } else {
        await expect(header.locator('nav a:visible')).toHaveCount(6)
        await header.locator('nav a[href$="#work"]:visible').click()
      }
      await expect(page).toHaveURL(/#work$/)
      await expect(page.locator('#work h2').first()).toBeInViewport()
    })
  }

  test('section links work from another page', async ({ page }) => {
    await page.goto('/en/cv/')
    const menu = page.getByRole('button', { name: 'Menu', exact: true })
    if (await menu.isVisible()) await menu.click()
    await page.locator('[data-testid="site-header"] a[href="/en/#contact"]:visible').click()
    await expect(page).toHaveURL(/\/en\/#contact$/)
    await expect(page.locator('#contact h2')).toBeInViewport({ timeout: 10_000 })
    await page.waitForTimeout(1200)
    await expect(page.locator('#contact h2')).toBeInViewport()
  })

  test('the CV has the same structure in both languages and prints without the site', async ({ page }) => {
    const shapes: string[][] = []
    for (const { cv } of locales) {
      await page.goto(cv)
      await expect(page.locator('h1')).toHaveCount(1)
      shapes.push(await page.locator('main section').evaluateAll((sections) =>
        sections.map((section) => `${section.getAttribute('aria-labelledby')}:${section.querySelectorAll('li, dt').length}`)))
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
    }
    expect(shapes[0]).toEqual(shapes[1])
    await page.emulateMedia({ media: 'print' })
    await expect(page.getByTestId('site-header')).toBeHidden()
    await expect(page.locator('footer')).toBeHidden()
    await expect(page.locator('#cv-experience')).toBeVisible()
  })

  for (const path of ['/', '/en/', '/cv/', '/en/cv/']) {
    test(`${path} has no detectable accessibility violations`, async ({ page }) => {
      await page.goto(path)
      await page.waitForTimeout(600)
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target).join(' | ')}`)).toEqual([])
    })
  }
})

test.describe('details on the pages around it', () => {
  test('no project name is cut off in the case study index', async ({ page }) => {
    for (const path of ['/case-studies/', '/en/case-studies/']) {
      await page.goto(path);
      const titles = page.locator('.case-study-project-tile__title');
      await expect(titles.first()).toBeVisible();
      for (const width of [320, 390, 834, 1100, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        // Sizes ease for 0.15s after a resize, so this measures the settled layout.
        await page.evaluate(async () => {
          await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
          await Promise.allSettled(document.getAnimations().map((animation) => animation.finished));
        });
        const cut = await titles.evaluateAll((nodes) => nodes.filter((node) => {
          const range = document.createRange();
          range.selectNodeContents(node);
          const tile = node.closest('.case-study-project-tile') as HTMLElement;
          return range.getBoundingClientRect().right > tile.getBoundingClientRect().right + 1;
        }).map((node) => node.textContent));
        expect(cut, `${path} at ${width}px`).toEqual([]);
      }
    }
  });

  test('a service breadcrumb reads on one line', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/en/services/product-prototypes/');
    const middles = await page.getByRole('navigation', { name: 'Breadcrumb' }).locator('> *').evaluateAll((nodes) => nodes.map((node) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      const box = range.getBoundingClientRect();
      return Math.round(box.top + box.height / 2);
    }));
    expect(Math.max(...middles) - Math.min(...middles)).toBeLessThanOrEqual(1);
  });
});
