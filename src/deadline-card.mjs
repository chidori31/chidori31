import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'

const docs = new URL('../docs/', import.meta.url)

// Use the rendered six-minute example rather than maintaining a second chart.
export async function makeDeadlineCards(chromium, channel) {
  const browser = await chromium.launch({ channel })
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
    await page.route('**/*', route =>
      route.request().url().startsWith(docs.href) ? route.continue() : route.abort())
    for (const lang of ['en', 'ru']) {
      const prefix = lang === 'ru' ? 'ru/' : ''
      await page.goto(new URL(prefix + 'syncguard/deadlines/index.html', docs).href)
      await page.locator('#board').waitFor()
      assert.equal(await page.locator('#outcome').innerText(), 'synchronization_delay')
      assert.equal(await page.locator('#count').innerText(), '1')
      await page.evaluate(() => {
        const take = s => document.querySelector(s)
        const box = document.createElement('main')
        const left = document.createElement('section')
        const byline = document.createElement('p')
        byline.textContent = 'github.com/chidori31/SyncGuard'
        const caption = document.createElement('p')
        const ru = document.documentElement.lang === 'ru'
        caption.textContent = ru ? '0 ₽ расхождений. Одно нарушение.' : '₽0 at risk. One timing violation.'
        const name = take('.brand')
        const title = take('h1')
        if (!ru) title.textContent = 'Same amount. On time?'
        left.append(take('.eyebrow'), title, caption)
        box.append(left, take('#detail'))
        const top = document.createElement('header')
        top.append(name, byline)
        document.body.replaceChildren(top, box)
      })
      await page.addStyleTag({ content: `
        body { width: 1090px; margin: auto }
        header { padding-block: 36px 26px; border-bottom-color: #b7c1d6 }
        .brand { font-size: 30px; gap: 14px }
        header p { font: 600 20px var(--mono); color: var(--muted) }
        .mark { width: 42px; padding: 11px 9px }
        main { display: grid; grid-template-columns: 1fr 555px; gap: 32px; align-items: center; height: 515px }
        .eyebrow, .eyebrow span { font-size: 19px }
        h1 { font-size: 67px; letter-spacing: -.053em; margin: 22px 0 29px; line-height: 1.04 }
        section p:last-child { font-size: 25px; line-height: 1.35; color: var(--blue); font-weight: 570 }
        .timeline { align-self: center; padding: 38px 32px; border-radius: 22px }
        .stamp h2 { font-size: 29px }
        #outcome { font-size: 18px }
        .amounts { font-size: 18px; margin-top: 21px }
        #start { padding-top: 22px; margin: 25px 0 16px; font-size: 18px }
        .chart { gap: 13px }
        .track { font-size: 19px; gap: 18px }
        .track div { height: 11px }
        .track b { font-size: 21px }
        #reason { font-size: 20px; margin-top: 24px }
      ` })
      await page.evaluate(() => document.fonts.ready)
      assert.ok(await page.evaluate(() => {
        const edge = document.querySelector('#detail').getBoundingClientRect()
        return edge.bottom < 610 && edge.right <= 1160 && document.documentElement.scrollWidth === 1200 &&
          [...document.querySelectorAll('body *')].every(e => !e.clientWidth || e.scrollWidth <= e.clientWidth + 1)
      }))
      const path = fileURLToPath(new URL('assets/deadlines-' + lang + '.png', docs))
      await page.screenshot({ path, animations: 'disabled' })
    }
  } finally {
    await browser.close()
  }
}
