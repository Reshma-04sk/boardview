import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

// Known messages that are not app errors. Each is matched exactly, so anything else still fails.
//  - THREE.Clock deprecation: react-three-fiber creates THREE.Clock internally.
//  - GL driver "GPU stall due to ReadPixels": logged by Chromium's GPU driver, not the page.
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

const CHAPTERS = [
  'brains',
  'teardown',
  'senses',
  'motion',
  'wiring',
  'talk',
  'fundamentals',
  'projects',
  'power-on',
]

test('boot sequence hands off to the hero, and every chapter is reachable', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/')

  await expect(page.getByRole('status')).toHaveCount(0, { timeout: 25_000 })
  await expect(page.getByRole('heading', { level: 1, name: 'Silicon' })).toBeVisible()
  // One WebGL stage (R3F tags its canvas with data-engine); the 2D canvases are readouts.
  await expect(page.locator('canvas[data-engine]')).toHaveCount(1)

  for (const id of CHAPTERS) {
    await page.evaluate((target) => document.getElementById(target)?.scrollIntoView(), id)
    await expect(page.locator(`#${id}`)).toBeInViewport({ ratio: 0.05 })
  }

  await expect(page.getByText(/by GameDevGiant/)).toBeVisible()
  await expect(page.getByRole('link', { name: 'Explore' }).first()).toBeVisible()
  expect(errors, errors.join('\n')).toEqual([])
})

test('menu overlay jumps to a chapter behind the curtain', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/')
  await expect(page.getByRole('status')).toHaveCount(0, { timeout: 25_000 })

  await page.getByRole('button', { name: 'Menu' }).click()
  const menu = page.getByRole('dialog', { name: 'Chapters' })
  await expect(menu).toBeVisible()
  await menu.getByRole('link', { name: /Teardown/ }).click()

  await expect(menu).toBeHidden()
  await expect(page.locator('#teardown')).toBeInViewport({ ratio: 0.3 })
  expect(errors, errors.join('\n')).toEqual([])
})

test('reduced motion: boots and shows the hero without animation', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  const errors = collectErrors(page)
  await page.goto('/')
  await expect(page.getByRole('status')).toHaveCount(0, { timeout: 25_000 })
  await expect(page.getByRole('heading', { level: 1, name: 'Silicon' })).toBeVisible()
  expect(errors, errors.join('\n')).toEqual([])
  await context.close()
})
