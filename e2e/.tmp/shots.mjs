import { chromium } from '@playwright/test'
const out = process.argv[2]
const list = process.argv.slice(3)
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 810 } })
await page.goto('http://localhost:3000/')
await page.waitForTimeout(12000)
const go = (id, f) =>
  page.evaluate(
    ([id, f]) => {
      const e = document.getElementById(id)
      window.scrollTo(
        0,
        e.getBoundingClientRect().top + scrollY + f * Math.max(0, e.offsetHeight - innerHeight),
      )
    },
    [id, f],
  )
for (const spec of list) {
  const [id, f] = spec.split('@')
  await go(id, Number(f))
  await page.waitForTimeout(3200)
  await page.screenshot({ path: `${out}/story-${id}-${f}.png` })
}
await browser.close()
