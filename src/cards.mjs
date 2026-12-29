// Optional maintainer tool. The site and its unit tests do not need a browser.
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { slugs } from './render.mjs'

const pages = new URL('../docs/', import.meta.url)
const cards = new URL('assets/cards/', pages)
const scenes = {
  runbend: 'ci-win', syncguard: 'checks-outage', documents: 'terms-conflict',
  buyer: 'order-all', training: 'queue-promoted', campusops: 'patch-conflict',
  news: 'draft-separate', vsm: 'roster-complete',
}

const printLayout = `
  :root { background: #e9efff }
  body { width: 1200px; height: 630px }
  header.wrap { position: absolute; top: 57px; left: 58px; border: 0; min-height: 0; width: auto }
  .brand { font-size: 1.55rem }
  .mark { width: 42px; padding: 10px 8px; border-radius: 12px }
  #language, .github, .walkthrough, .related, footer.wrap, .actions, .source, .copy > p:not([class]) {
    display: none;
  }
  main.wrap { width: 100%; padding: 0 58px }
  .project {
    padding: 0;
    height: 630px;
    grid-template-columns: minmax(0, 1fr) 570px;
    column-gap: 40px;
    border: 0;
  }
  .copy { padding-top: 40px }
  .project-label { font-size: 1.5rem; color: var(--blue) }
  .project-label span { display: none }
  .single h1 { font-size: 50px; line-height: 1.07; letter-spacing: -.05em; margin: 17px 0 }
  .copy p.tech { font-size: 1.12rem; margin-top: 30px }
  .copy::after {
    content: 'Synthetic example';
    position: absolute;
    bottom: 56px;
    border: 1px solid #b2c2e8;
    background: #f7f9ff;
    border-radius: 30px;
    font-weight: 500;
    padding: 6px 15px;
    color: #3c537e;
  }
  :lang(ru) .copy::after { content: 'Учебный пример' }
  #runbend .copy::after { content: 'Simulation · Vite CI' }
  :lang(ru) #runbend .copy::after { content: 'Прогноз · CI Vite' }
  .lab { box-shadow: 0 14px 42px #1c3b9115; border: 1px solid #d2dbf3; --pad: 28px }
  .lab .note { font-size: 1rem }
`

export async function makeCards(chromium, channel) {
  await mkdir(cards, { recursive: true })
  const browser = await chromium.launch({ channel })
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, offline: true })
    await page.route('https://**', route => route.abort())
    for (const lang of ['en', 'ru']) {
      const prefix = lang === 'ru' ? 'ru/' : ''
      for (const slug of slugs) {
        const name = slug + '-' + lang + '.png'
        await page.goto(new URL(prefix + slug + '/index.html', pages).href)
        await page.locator(`a[aria-controls="${scenes[slug]}"]`).click()
        await page.mouse.move(0, 0)
        await page.addStyleTag({ content: printLayout })
        await page.evaluate(async () => {
          await document.fonts.ready
          window.scrollTo(0, 0)
        })
        const ready = await page.evaluate(id => {
          const fits = selector => {
            const box = document.querySelector(selector).getBoundingClientRect()
            return box.left >= 0 && box.right <= innerWidth && box.top > 24 && box.bottom < innerHeight - 24
          }
          return document.getElementById(id).offsetHeight > 0 && fits('.lab') && fits('.copy')
            && document.querySelector('.copy').getBoundingClientRect().bottom < 522
            && document.documentElement.scrollWidth === innerWidth
            && document.documentElement.scrollHeight === innerHeight
        }, scenes[slug])
        if (!ready) throw new Error('Review card layout: ' + name)
        await page.screenshot({ path: fileURLToPath(new URL(name, cards)), animations: 'disabled' })
      }
    }
  } finally {
    await browser.close()
  }
}
