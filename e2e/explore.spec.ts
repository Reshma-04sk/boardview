import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const IGNORED_CONSOLE = [
  /^THREE\.Clock: This module has been deprecated/,
  /^\[\.WebGL-[^\]]*\]GL Driver Message .*GPU stall due to ReadPixels/,
]

function collectErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() !== 'error' && msg.type() !== 'warning') return
    if (IGNORED_CONSOLE.some((p) => p.test(msg.text()))) return
    errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))
  return errors
}

test('library: search, filter, open a part and close it', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/explore')
  await expect(page.getByRole('heading', { level: 1, name: 'Explore' })).toBeVisible()
  await expect(page.getByText('32 results')).toBeVisible()

  await page.getByRole('searchbox', { name: 'Search parts' }).fill('ssd1306')
  await expect(page.getByText('1 result for “ssd1306”')).toBeVisible()
  await page.getByRole('searchbox', { name: 'Search parts' }).fill('')

  await page.getByRole('button', { name: /^Power/ }).click()
  await expect(page.getByText('2 results')).toBeVisible()
  await page.getByRole('button', { name: /^All/ }).click()

  await page.getByRole('button', { name: /^NE555 Timer:/ }).click()
  const dialog = page.getByRole('dialog', { name: 'NE555 Timer' })
  await expect(dialog).toBeVisible()
  await expect(page).toHaveURL(/\/explore\/ne555$/)
  await expect(dialog.getByText('4.5–16 V (NE555)')).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Exploded view' })).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/\/explore$/)
  expect(errors, errors.join('\n')).toEqual([])
})

test('deep link opens the inspect view, and "pairs well with" navigates', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/explore/dht22')
  const dialog = page.getByRole('dialog', { name: 'DHT22 (AM2302)' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('heading', { name: /Code/ })).toBeVisible()
  await dialog.getByRole('button', { name: 'ESP32 DevKit' }).click()
  await expect(page.getByRole('dialog', { name: 'ESP32 DevKit' })).toBeVisible()
  await expect(page).toHaveURL(/\/explore\/esp32$/)
  expect(errors, errors.join('\n')).toEqual([])
})

test('unknown addresses get the site 404 page', async ({ page }) => {
  for (const path of ['/nope', '/explore/nope']) {
    const response = await page.goto(path)
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: 'Open circuit' })).toBeVisible()
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
  }
  await page.getByRole('link', { name: /Explore the parts/ }).click()
  await expect(page).toHaveURL(/\/explore$/)
})

test('each page has its own canonical URL and share card', async ({ page }) => {
  for (const path of ['/', '/explore', '/explore/dht22', '/explore/compare']) {
    await page.goto(path)
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
    expect(new URL(canonical!).pathname).toBe(path)
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      await page.title(),
    )
    const image = await page.locator('meta[property="og:image"]').getAttribute('content')
    const { pathname, search } = new URL(image!)
    expect((await page.request.get(pathname + search)).headers()['content-type']).toBe('image/png')
  }
})

test('compare two boards', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/explore/compare?a=pi-zero&b=arduino-uno')
  await expect(page.getByRole('heading', { level: 1, name: 'Board vs board' })).toBeVisible()
  await expect(page.getByRole('table')).toContainText('Raspberry Pi Zero')
  await expect(page.getByRole('table')).toContainText('Arduino Uno R3')
  expect(errors, errors.join('\n')).toEqual([])
})

test('every page has the same working header', async ({ page }) => {
  for (const path of ['/explore', '/explore/rc522', '/explore/compare']) {
    await page.goto(path)
    const nav = page.getByRole('navigation', { name: 'Main' })
    await expect(nav.getByRole('link', { name: /SILICON/ })).toHaveAttribute('href', '/')
    for (const name of ['Story', 'Explore', 'Compare'])
      await expect(nav.getByRole('link', { name, exact: true })).toBeVisible()
  }
  await page.goto('/')
  await expect(page.getByRole('status')).toHaveCount(0, { timeout: 25_000 })
  const nav = page.getByRole('navigation', { name: 'Main' })
  await expect(nav.getByRole('link', { name: 'Explore' })).toBeVisible()
  await expect(nav.getByRole('button', { name: 'Menu' })).toBeVisible()
})
