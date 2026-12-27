import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { firstDivergence, runAgent, writeRefund } from '../../lib/journeys/agent-journey'
import { process, report } from '../../lib/journeys/data-journey'

test.describe('data journey, calculation', () => {
  const records = process()
  const byKey = (key: string) => records.find((record) => record.key === key)!

  test('three formats become one', () => {
    expect(byKey('A-101').sale).toEqual({ id: 'A-101', date: '2026-11-03', store: 'Madrid', amount: 120 })
    expect(byKey('T-07').sale).toEqual({ id: 'T-07', date: '2026-11-03', store: 'Madrid', amount: 90 })
    expect(byKey('H-12').sale).toEqual({ id: 'H-12', date: '2026-11-04', store: 'Valencia', amount: 70 })
    expect(byKey('H-13').sale.store).toBeNull()
  })

  test('each problem is found for its own reason', () => {
    expect(byKey('T-08').verdict).toBe('accepted')
    expect(byKey('T-08b')).toMatchObject({ verdict: 'duplicate', fingerprint: byKey('T-08').fingerprint })
    expect(byKey('H-13')).toMatchObject({ verdict: 'held', rules: { unique: true, store: false, amount: true } })
    expect(byKey('H-14')).toMatchObject({ verdict: 'held', rules: { unique: true, store: true, amount: false } })
  })

  test('every delivery is accounted for and the checks change the answer', () => {
    const checked = report(records, true)
    expect(checked).toMatchObject({ received: 9, accepted: 6, duplicate: 1, held: 2, total: 465, gap: 75, heldAmount: 7055 })
    expect(checked.received).toBe(checked.accepted + checked.duplicate + checked.held)
    expect(report(records, false)).toMatchObject({ total: 7565, gap: 7030 })
  })
})

test.describe('agent journey, calculation', () => {
  test('the recorded run fails for one missing step and the corrected run passes', () => {
    const recorded = runAgent('recorded')
    const corrected = runAgent('corrected')
    expect(recorded).toMatchObject({ valid: false, passed: 2, checks: { delivered: true, currency: true, evidence: false, remaining: false } })
    expect(recorded.draft.amount).toBe(84)
    expect(recorded.steps).not.toContain('action')
    expect(corrected).toMatchObject({ valid: true, passed: 4, needsApproval: true })
    expect(corrected.draft.amount).toBe(54)
    expect(corrected.steps[firstDivergence(recorded.steps, corrected.steps)]).toBe('refunds')
  })

  test('a run repeats exactly and an action is written once', () => {
    expect(runAgent('recorded')).toEqual(runAgent('recorded'))
    expect(runAgent('recorded').mark).not.toBe(runAgent('corrected').mark)
    const { draft } = runAgent('corrected')
    const first = writeRefund(new Map(), draft)
    const second = writeRefund(first.ledger, draft)
    expect([first.written, second.written]).toEqual([true, false])
    expect(second.ledger.size).toBe(1)
  })
})

test.describe('journeys on the page', () => {
  test('a record can be followed to the answer, with and without checks', async ({ page }) => {
    await page.goto('/en/#data-journey', { waitUntil: 'networkidle' })
    const journey = page.locator('#data-journey')
    const next = journey.getByRole('button', { name: 'Next', exact: true })
    await journey.getByRole('button', { name: /^Record H-13/ }).click()
    for (const stage of ['ingestion', 'transformation', 'checks']) {
      await next.click()
      await expect(journey).toHaveAttribute('data-stage', stage)
    }
    await expect(journey.getByText('Failed')).toHaveCount(1)
    await expect(journey.getByText('9 received = 6 accepted + 1 duplicate + 2 held').first()).toBeVisible()
    await next.click()
    await next.click()
    await expect(next).toBeDisabled()
    await expect(journey.getByRole('blockquote')).toContainText('€75 more')
    await journey.getByRole('checkbox').check()
    await expect(journey.getByRole('blockquote')).toContainText('€7,030 more')
  })

  test('the agent run stops, is corrected, waits for a person and writes once', async ({ page }) => {
    await page.goto('/en/#agent-journey', { waitUntil: 'networkidle' })
    const journey = page.locator('#agent-journey')
    const next = journey.getByRole('button', { name: 'Next', exact: true })
    for (let i = 0; i < 4; i += 1) await next.click()
    await expect(journey).toHaveAttribute('data-step', 'validation')
    await expect(next).toBeDisabled()
    await expect(journey.getByText('2 of 4 checks passed', { exact: true })).toBeVisible()
    await journey.getByRole('button', { name: 'Repeat the run' }).click()
    await expect(journey.getByText(/^Repeated 1 time\. Same result/)).toBeVisible()

    await journey.getByRole('button', { name: 'Change one thing and run it again' }).click()
    await expect(journey).toHaveAttribute('data-step', 'refunds')
    await next.click()
    await next.click()
    await expect(journey.getByText('4 of 4 checks passed', { exact: true })).toBeVisible()
    await next.click()
    await expect(next).toBeDisabled()
    await journey.getByRole('button', { name: 'Reject' }).click()
    await expect(journey.getByText(/^Rejected\. Nothing was written/)).toBeVisible()
    await expect(next).toBeDisabled()
    await journey.getByRole('button', { name: 'Approve' }).click()
    await expect(journey.getByText(/^Refund written once/)).toBeVisible()
    await journey.getByRole('button', { name: 'Send it again' }).click()
    await expect(journey.getByText(/Nothing was repeated/)).toBeVisible()
  })

  test('both journeys have the same steps in both languages and say that no model runs', async ({ page }) => {
    const shapes: number[][] = []
    for (const [path, claim] of [['/', 'No se ejecuta ningún modelo'], ['/en/', 'No model runs']] as const) {
      await page.goto(path)
      await expect(page.locator('#journeys')).toContainText(claim)
      shapes.push(await page.locator('#journeys').evaluate((section) =>
        ['button', 'li', 'tr', 'dt', 'a'].map((name) => section.querySelectorAll(name).length)))
    }
    expect(shapes[0]).toEqual(shapes[1])
  })

  test('the finished journeys have no detectable accessibility violations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/en/', { waitUntil: 'networkidle' })
    await page.locator('#data-journey').getByRole('button', { name: 'Answer' }).click()
    await page.locator('#data-journey').getByRole('checkbox').check()
    await page.locator('#data-journey summary').click()
    await page.locator('#agent-journey').getByRole('button', { name: 'Validation' }).first().click()
    await page.locator('#agent-journey').getByRole('button', { name: 'Change one thing and run it again' }).click()
    await page.locator('#agent-journey summary').click()
    const { violations } = await new AxeBuilder({ page }).include('#journeys').analyze()
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target).join(' | ')}`)).toEqual([])
  })

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false })
    test('the whole journey can be read', async ({ page }) => {
      await page.goto('/en/')
      await page.locator('#data-journey summary').click()
      await expect(page.locator('#data-journey table')).toBeVisible()
      await page.locator('#agent-journey summary').click()
      await expect(page.locator('#agent-journey details')).toContainText('4 of 4 checks passed')
    })
  })
})

test.describe('search', () => {
  test('opens from the header, finds a project and restores the focus', async ({ page }) => {
    await page.goto('/en/', { waitUntil: 'networkidle' })
    const header = page.getByTestId('site-header')
    const compact = header.getByRole('button', { name: 'Menu', exact: true })
    const narrow = await compact.isVisible()
    if (narrow) await compact.click()
    await header.getByRole('button', { name: 'Search' }).last().click()
    const dialog = page.getByRole('dialog', { name: 'Search this site' })
    await expect(dialog.getByRole('combobox')).toBeFocused()
    const { violations } = await new AxeBuilder({ page }).include('dialog[open]').analyze()
    expect(violations.map(({ id }) => id)).toEqual([])
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(narrow ? compact : header.getByRole('button', { name: 'Search' })).toBeFocused()
  })

  test('the keyboard reaches systems, problems, skills, the CV and contact', async ({ page }) => {
    await page.goto('/en/', { waitUntil: 'networkidle' })
    const dialog = page.getByRole('dialog', { name: 'Search this site' })
    const go = async (query: string, address: RegExp) => {
      await page.keyboard.press('Control+k')
      await expect(dialog.getByRole('combobox')).toBeFocused()
      await page.keyboard.type(query)
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(address)
    }
    await go('opstwin', /#system-opstwin$/)
    await expect(page.locator('[data-architecture-stage]')).toHaveAttribute('data-focus', 'opstwin')
    await go('langgraph', /#domain-agents$/)
    await go('make ai reliable', /#mission-trust$/)
    await go('contact', /#contact$/)
    await go('cv', /\/en\/cv\/?$/)
  })

  test('accents do not matter, and nothing found is said', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.keyboard.press('Control+k')
    const dialog = page.getByRole('dialog', { name: 'Buscar en esta web' })
    await dialog.getByRole('combobox').fill('decision')
    await expect(dialog.getByRole('option', { name: /Inteligencia de decisión/ })).toBeVisible()
    await dialog.getByRole('combobox').fill('zzzz')
    await expect(dialog.getByRole('status')).toHaveText(/^Sin resultados/)
  })
})
