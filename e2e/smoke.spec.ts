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

test('the hero is whole again after scrolling away and back', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('status')).toHaveCount(0, { timeout: 25_000 })
  // Leave at once, while the letters are still rising, then return.
  await page.evaluate(() => document.getElementById('teardown')?.scrollIntoView())
  await page.waitForTimeout(2000)
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(page.getByRole('link', { name: 'Start the build' })).toBeVisible()
  await expect
    .poll(() =>
      page.locator('.hero-char').evaluateAll((chars) =>
        chars.map((c) => {
          const m = new DOMMatrix(getComputedStyle(c).transform)
          return Math.abs(m.m42) < 1
        }),
      ),
    )
    .toEqual(Array(7).fill(true))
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

test('chapters 06–10: netlist, spectrum, gallery, build sheets and outro', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/')
  await expect(page.getByRole('status')).toHaveCount(0, { timeout: 25_000 })

  // 06: every wire in the netlist, and hovering a row marks it (and its 3D wire).
  const wiring = page.locator('#wiring')
  await expect(wiring.locator('[data-wire]')).toHaveCount(5)
  await page.evaluate(() => document.getElementById('wiring')?.scrollIntoView())
  const trig = wiring.locator('[data-wire="trig"]')
  await trig.hover()
  await expect(trig).toHaveAttribute('data-hover', '1')

  // 07: the spectrum chart and its table view.
  const talk = page.locator('#talk')
  await expect(talk.getByRole('img', { name: /spectrum/i })).toHaveCount(1)
  await expect(talk.getByRole('table')).toContainText('SX1278')

  // 08: six fundamentals, each with an inspect link where the registry has the part.
  const gallery = page.getByRole('region', { name: 'Fundamental components' })
  await expect(gallery.locator('[data-card]:not([aria-hidden])')).toHaveCount(6)
  await expect(gallery.getByRole('link', { name: /Inspect in 3D/ })).toHaveCount(5)

  // 09: four build sheets whose part chips open real inspect pages.
  const projects = page.locator('#projects')
  await expect(projects.getByRole('heading', { level: 3 })).toHaveCount(4)
  await expect(projects.getByRole('link', { name: 'SX1278 LoRa' })).toHaveAttribute(
    'href',
    '/explore/lora-sx1278',
  )

  // 10: power on; the rails report up once the outro is scrolled through.
  await page.evaluate(() => {
    const el = document.getElementById('power-on')!
    window.scrollTo(0, el.offsetTop + el.offsetHeight - window.innerHeight)
  })
  await expect(page.getByText('ALL RAILS UP', { exact: true })).toBeVisible({ timeout: 10_000 })
  const outro = page.locator('#power-on')
  await expect(outro.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
    'href',
    'https://github.com/Reshma-04sk',
  )
  await expect(outro.getByRole('link', { name: '@Reshma-04sk' })).toBeVisible()
  // No unfilled placeholders anywhere on the page.
  await expect(page.locator('body')).not.toContainText('[ADD')
  expect(errors, errors.join('\n')).toEqual([])
})
