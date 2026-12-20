import { chromium, devices } from '@playwright/test'
const out = process.argv[2]
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 810 } })
// Library
await page.goto('http://localhost:3000/explore')
await page.waitForTimeout(3000)
await page.mouse.wheel(0, 420)
await page.waitForTimeout(3500)
await page.screenshot({ path: `${out}/1-explore-grid.png` })
// Inspect: HC-SR04 with a pin highlighted from the pinout list
await page.goto('http://localhost:3000/explore/hc-sr04')
await page.waitForTimeout(4500)
await page.getByRole('dialog').locator('li', { hasText: 'High for the round-trip time' }).hover()
await page.waitForTimeout(800)
await page.screenshot({ path: `${out}/2-inspect-hc-sr04-pin.png` })
// Inspect: exploded view
await page.goto('http://localhost:3000/explore/relay-module')
await page.waitForTimeout(4000)
await page.getByRole('button', { name: 'Exploded view' }).click()
await page.waitForTimeout(2000)
await page.screenshot({ path: `${out}/3-inspect-relay-exploded.png` })
// Compare
await page.goto('http://localhost:3000/explore/compare?a=pi-zero&b=esp32')
await page.waitForTimeout(4500)
await page.screenshot({ path: `${out}/4-compare.png`, fullPage: false })
// Phone library
const phone = await browser.newPage({ ...devices['iPhone 13'], deviceScaleFactor: 1 })
await phone.goto('http://localhost:3000/explore')
await phone.waitForTimeout(3000)
await phone.mouse.wheel(0, 500)
await phone.waitForTimeout(3000)
await phone.screenshot({ path: `${out}/5-explore-phone.png` })
await browser.close()
