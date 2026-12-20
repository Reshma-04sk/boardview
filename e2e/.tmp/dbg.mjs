import { chromium } from '@playwright/test'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 810 } })
await page.goto('http://localhost:3000/')
await page.waitForTimeout(11000)
await page.evaluate(() => {
  const e = document.getElementById('teardown')
  window.scrollTo(
    0,
    e.getBoundingClientRect().top + scrollY + 0.85 * (e.offsetHeight - innerHeight),
  )
})
await page.waitForTimeout(3000)
console.log(
  await page.evaluate(() => {
    const els = [...document.querySelectorAll('div')].filter(
      (d) => d.textContent?.trim().endsWith('BCM2835 SoC') && d.className.includes('label'),
    )
    return {
      beat: window.__scroll.beat,
      n: els.length,
      info: els.map((e) =>
        JSON.stringify({
          rect: e.getBoundingClientRect(),
          p: e.parentElement?.getAttribute('style'),
          z: getComputedStyle(e.parentElement.parentElement).zIndex,
          pp: e.parentElement.parentElement.getAttribute('style'),
          canvasParentZ: getComputedStyle(
            document.querySelector('canvas').parentElement.parentElement,
          ).zIndex,
        }),
      ),
    }
  }),
)
await browser.close()
