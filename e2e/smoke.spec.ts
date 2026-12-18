import { expect, test } from '@playwright/test'

// Known messages that are not app errors. Each is matched exactly, so anything else still fails the test.
//  - THREE.Clock deprecation: react-three-fiber 9.8.x creates THREE.Clock internally. Remove this when fiber moves to THREE.Timer.
//  - GL driver "GPU stall due to ReadPixels": logged by the headless Chromium GPU driver, not by the page.
const IGNORED_CONSOLE = [
  /^THREE\.Clock: This module has been deprecated/,
  /^\[\.WebGL-[^\]]*\]GL Driver Message .*GPU stall due to ReadPixels/,
]

test('home page loads, a component opens, and a pin shows its details', async ({ page }) => {
  const consoleErrors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() !== 'error' && msg.type() !== 'warning') return
    const text = msg.text()
    if (IGNORED_CONSOLE.some((pattern) => pattern.test(text))) return
    consoleErrors.push(text)
  })
  page.on('pageerror', (err) => consoleErrors.push(err.message))

  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'Component Explorer' })).toBeVisible()

  await page.getByRole('button', { name: 'DS18B20 Digital Thermometer' }).click()
  await expect(page.getByRole('heading', { name: 'DS18B20 Digital Thermometer' })).toBeVisible()

  await page.getByRole('button', { name: /^DQ/ }).click()

  const panel = page.getByRole('dialog', { name: /DQ/ })
  await expect(panel).toBeVisible()
  await expect(panel.getByText('1-Wire data line')).toBeVisible()
  await expect(panel.getByRole('link', { name: 'Manufacturer datasheet' })).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()

  expect(consoleErrors, consoleErrors.join('\n')).toEqual([])
})
