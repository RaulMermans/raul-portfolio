import { expect, test } from '@playwright/test'

// The home page leads with engineering. The creative and technical portfolios stay one step away.
for (const prefix of ['/en', ''] as const) {
  test(`${prefix || '/es'} home keeps routes into the archive and the creative portfolio`, async ({ page }) => {
    await page.goto(`${prefix}/`, { waitUntil: 'domcontentloaded' })
    await expect(page.locator(`main a[href="${prefix}/creative/"]`)).toHaveCount(1)
    await expect(page.locator(`main a[href="${prefix}/about/"]`)).toHaveCount(1)
    await expect(page.locator(`main a[href="${prefix}/case-studies/"]`)).toHaveCount(1)
    await expect(page.locator(`footer a[href="${prefix}/technical/"]`)).toHaveCount(1)
    await expect(page.locator(`footer a[href="${prefix}/photography/"]`)).toHaveCount(1)
    await page.locator(`main a[href="${prefix}/creative/"]`).click()
    await expect(page).toHaveURL(new RegExp(`${prefix}/creative/$`))
    await expect(page.locator('h1')).toBeVisible()
  })
}
