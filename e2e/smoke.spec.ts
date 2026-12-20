import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

// Known messages that are not app errors. Each is matched exactly, so anything else still fails the test.
//  - THREE.Clock deprecation: react-three-fiber 9.8.x creates THREE.Clock internally. Remove this when fiber moves to THREE.Timer.
//  - GL driver "GPU stall due to ReadPixels": logged by the headless Chromium GPU driver, not by the page.
const IGNORED_CONSOLE = [
  /^THREE\.Clock: This module has been deprecated/,
  /^\[\.WebGL-[^\]]*\]GL Driver Message .*GPU stall due to ReadPixels/,
]

function collectErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() !== 'error' && msg.type() !== 'warning') return
    const text = msg.text()
    if (IGNORED_CONSOLE.some((pattern) => pattern.test(text))) return
    errors.push(text)
  })
  page.on('pageerror', (err) => errors.push(err.message))
  return errors
}

const SECTIONS = ['specs', 'teardown', 'gallery', 'uses', 'numbers', 'outro']

test('preloader hands off, hero reveals, and every section scrolls into view', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/')

  // The preloader lifts once the model is ready, then the hero headline is revealed.
  await expect(page.locator('.preloader')).toHaveCount(0, { timeout: 20_000 })
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(1)

  // On wide screens the gallery becomes a horizontal track: its height is set from the track width.
  const wide = (page.viewportSize()?.width ?? 0) >= 768
  const galleryHeight = await page.locator('#gallery').evaluate((el) => el.style.height)
  if (wide) expect(galleryHeight).toMatch(/px$/)
  else expect(galleryHeight).toBe('')

  for (const id of SECTIONS) {
    await page.evaluate((target) => document.getElementById(target)?.scrollIntoView(), id)
    await expect(page.locator(`#${id}`)).toBeInViewport({ ratio: 0.05 })
  }

  // Credits for the CC BY model must be on the page.
  await expect(page.getByText(/by F2A on Sketchfab/)).toBeVisible()
  expect(errors, errors.join('\n')).toEqual([])
})

test('reduced motion: content is visible without scroll animation', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  const errors = collectErrors(page)
  await page.goto('/')

  await expect(page.locator('.preloader')).toHaveCount(0, { timeout: 20_000 })
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

  // The gallery stacks vertically instead of becoming a horizontal scroll track.
  const height = await page.locator('#gallery').evaluate((el) => el.style.height)
  expect(height).toBe('')

  // Counters show their final values straight away.
  await expect(page.locator('.stat__value').first()).toHaveText('8')
  expect(errors, errors.join('\n')).toEqual([])
  await context.close()
})
