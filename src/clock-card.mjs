import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'

const docs = new URL('../docs/', import.meta.url)

// Take the decisions and event positions from the actual first trial.
export async function makeClockCards(chromium, channel) {
  const browser = await chromium.launch({ channel })
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
    await page.route('**/*', route =>
      route.request().url().startsWith(docs.href) ? route.continue() : route.abort())
    for (const lang of ['en', 'ru']) {
      const prefix = lang === 'ru' ? 'ru/' : ''
      await page.goto(new URL(prefix + 'training/clock/index.html', docs).href)
      await page.locator('#controls').waitFor()
      assert.equal(await page.locator('#wall strong').innerText(), lang === 'ru' ? 'Закрыто' : 'Closed')
      await page.addStyleTag({ content: `
        header, .method, .try, footer, #controls, .summary, .intro p:last-child, .rule { display: none }
        main { width: 1090px; margin: auto }
        .intro { padding: 41px 0 25px }
        .kicker { font-size: 19px }
        .kicker::after { content: 'chidori31'; float: right; letter-spacing: 0; text-transform: none }
        h1 { font-size: 59px; margin: 12px 0 0 }
        .plot { padding: 28px 40px 32px }
        .plot h2 { font-size: 23px }
        .plot-title { margin-bottom: 6px }
        #kind { font-size: 17px }
        .lane { grid-template-columns: 248px 1fr 132px; font-size: 20px; min-height: 47px; gap: 23px }
        .lane b { font-size: 22px }
        .rail { height: 8px }
        .rail i::after { border-width: 4px; width: 14px; height: 14px }
        .tracks { padding-bottom: 21px }
        .decision { padding: 16px 21px }
        .decision code { font-size: 23px }
        .decision strong { font-size: 21px }
        .decision span { font-size: 19px }
      ` })
      await page.evaluate(() => document.fonts.ready)
      assert.ok(await page.evaluate(() => {
        const card = document.querySelector('.plot').getBoundingClientRect()
        // The decorative end markers intentionally straddle a track edge.
        return card.bottom < 611 && document.documentElement.scrollWidth === 1200 &&
          [...document.querySelectorAll('body *:not(.rail, .rail i)')].every(e => !e.clientWidth || e.scrollWidth <= e.clientWidth + 1)
      }))
      const path = fileURLToPath(new URL('assets/clock-' + lang + '.png', docs))
      await page.screenshot({ path, animations: 'disabled' })
    }
  } finally {
    await browser.close()
  }
}
