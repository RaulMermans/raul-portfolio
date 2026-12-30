import { expect, test } from '@playwright/test'
import { OPS_BASELINE, OPS_PRESETS, simulateOperations } from '../../lib/journeys/ops-simulation'

test.describe('Sprint 03 — Commercial Intelligence, Flagships & Simulation', () => {
  test('OpsTwin simulation math is deterministic and sensitive to operational variables', () => {
    const base1 = simulateOperations(OPS_BASELINE)
    const base2 = simulateOperations(OPS_BASELINE)
    expect(base1).toEqual(base2)
    expect(base1.hours).toHaveLength(8)

    const spike = simulateOperations(OPS_PRESETS.spike)
    expect(spike.avgWaitMinutes).toBeGreaterThan(base1.avgWaitMinutes)
    expect(spike.endBacklog).toBeGreaterThan(base1.endBacklog)

    const streamlined = simulateOperations(OPS_PRESETS.streamlined)
    expect(streamlined.avgWaitMinutes).toBeLessThan(spike.avgWaitMinutes)
    expect(streamlined.slaCompliancePct).toBeGreaterThan(spike.slaCompliancePct)
  })

  test('OpsSimulation renders on homepage and responds to presets and sliders', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto('/en/', { waitUntil: 'networkidle' })

    const sim = page.locator('[data-ops-simulation]')
    await expect(sim).toBeVisible()
    await expect(sim.getByRole('heading', { name: 'Operational Scenario Simulation' })).toBeVisible()

    const spikeButton = sim.getByRole('button', { name: 'Demand spike (+42%)' })
    await spikeButton.click()
    await expect(spikeButton).toHaveAttribute('aria-pressed', 'true')

    const resetButton = sim.getByRole('button', { name: 'Reset to baseline' })
    await expect(resetButton).toBeEnabled()
    await resetButton.click()
    await expect(resetButton).toBeDisabled()
  })

  const flagships = [
    ['reeprov', 'Reeprov'],
    ['cortex-aion', 'Cortex Aion'],
    ['applied-ai-operations', 'Applied AI Operations'],
    ['iris', 'IRIS'],
    ['halo-control', 'HALO Control'],
    ['opstwin', 'OpsTwin'],
  ] as const

  for (const [slug, title] of flagships) {
    test(`flagship case study /en/case-studies/${slug} renders in Living Architecture theme`, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (err) => errors.push(err.message))
      await page.setViewportSize({ width: 1280, height: 900 })
      await page.goto(`/en/case-studies/${slug}/`, { waitUntil: 'networkidle' })

      const main = page.locator('main#main-content')
      await expect(main).toHaveAttribute('data-theme', 'architecture')
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
      await expect(page.locator('#problem')).toBeVisible()
      await expect(page.locator('#architecture')).toBeVisible()
      await expect(page.locator('#decisions')).toBeVisible()
      await expect(page.locator('#evidence')).toBeVisible()
      await expect(page.locator('#limitations')).toBeVisible()
      expect(errors).toEqual([])
    })
  }

  test('flagship interactive controls work (Reeprov branch, Applied AI gate, HALO router)', async ({ page }) => {
    await page.goto('/en/case-studies/reeprov/', { waitUntil: 'networkidle' })
    const candidate = page.getByRole('button', { name: 'Candidate branch (5/5)' })
    await candidate.click()
    await expect(candidate).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByText('INC-2041 candidate: 5/5 checks passed')).toBeVisible()

    await page.goto('/en/case-studies/applied-ai-operations/', { waitUntil: 'networkidle' })
    const standard = page.getByRole('button', { name: 'Standard approval flow' })
    await standard.click()
    await expect(standard).toHaveAttribute('aria-pressed', 'true')

    await page.goto('/en/case-studies/halo-control/', { waitUntil: 'networkidle' })
    const unroutable = page.getByRole('button', { name: 'Unroutable request' })
    await unroutable.click()
    await expect(page.getByText('REJECTED (explicit unroutable error)')).toBeVisible()
  })

  test('mobile homepage shows integrated spatial domain bar without horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/en/', { waitUntil: 'networkidle' })

    const bar = page.locator('[data-mobile-domain-bar]')
    await expect(bar).toBeVisible()
    const dataBtn = bar.getByRole('button', { name: 'Data Engineering' })
    await dataBtn.click()
    await expect(dataBtn).toHaveAttribute('aria-pressed', 'true')

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    expect(overflow).toBe(false)
  })

  test('redesigned service pages render in native architecture theme', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto('/en/services/product-prototypes/', { waitUntil: 'networkidle' })
    await expect(page.locator('main#main-content')).toHaveAttribute('data-theme', 'architecture')
    await expect(page.getByRole('heading', { level: 1, name: 'AI Systems & Applications' })).toBeVisible()

    await page.goto('/services/integraciones-ia/', { waitUntil: 'networkidle' })
    await expect(page.locator('main#main-content')).toHaveAttribute('data-theme', 'architecture')
    await expect(page.getByRole('heading', { level: 1, name: 'Automatización e integración de software' })).toBeVisible()
  })
})
