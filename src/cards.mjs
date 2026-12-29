// Optional maintainer tool. The site and its unit tests do not need a browser.
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { slugs } from './render.mjs'

const pages = new URL('../docs/', import.meta.url)
const cards = new URL('assets/cards/', pages)

// A downloaded image needs context when it travels without the surrounding walkthrough.
export const titles = {
  'ci-mac': ['Halving the macOS job could save 158s', 'Вдвое быстрее на macOS. Выигрыш 158 с'],
  'ci-win': ['98s less work on Windows. Same finish.', 'Минус 98 с на Windows. Сборка всё ещё идёт 6:16'],
  'ci-both': ['Halving both jobs saves another 19s', 'Обе задачи вдвое короче. Ещё 19 с экономии'],
  'ci-step': ['Six jobs, 172s less work, 51s saved', 'Шесть задач, минус 172 с работы и 51 с ожидания'],
  'checks-baseline': ['Three deals, two discrepancies', 'Три сделки, два расхождения'],
  'checks-outage': ['1C is offline. Two issues stay open.', '1С не отвечает. Оба расхождения остаются'],
  'checks-healthy': ['All three orders match again', 'Все три заказа прошли сверку'],
  'terms-conflict': ['Ten working days or fifteen?', 'Десять рабочих дней или пятнадцать?'],
  'terms-consistent': ['Both files say ten working days', 'В обоих файлах по десять рабочих дней'],
  'terms-ambiguous': ['Ten days. Working or calendar?', 'Десять дней. Рабочих или календарных?'],
  'terms-insufficient_evidence': ['A missing annex blocks comparison', 'Без приложения сравнить сроки нельзя'],
  'order-all': ['Two matches. Only one has a price.', 'Два совпадения. Цена есть у одного'],
  'order-priced': ['Six fittings add up to ₽5,880', 'Шесть тройников на 5 880 ₽'],
  'order-pending': ['No price yet. Keep the CSV cells empty.', 'Цены пока нет. В CSV пустые ячейки'],
  'queue-full': ['One place taken, two people waiting', 'Место занято. В очереди двое'],
  'queue-promoted': ['A cancels. B gets the place.', 'A отменяет запись. Место достаётся B'],
  'queue-confirmed': ['A calendar event for a confirmed place', 'После подтверждения можно скачать событие'],
  'queue-return': ['A rejoins the queue behind C', 'A возвращается в очередь после C'],
  'patch-omit': ['Omit the field to keep the owner', 'Поле пропустили. Владелец остался'],
  'patch-clear': ['An explicit null clears the owner', 'Значение null снимает привязку'],
  'patch-required': ['A required status cannot be null', 'Статус нельзя очистить через null'],
  'patch-conflict': ['A duplicate serial cancels both edits', 'Дубликат номера отменяет обе правки'],
  'draft-photo': ['One photo, three ways to handle it', 'Одно фото в трёх каналах'],
  'draft-text': ['How a link changes in plain text', 'Как выглядит ссылка в обычном тексте'],
  'draft-limit': ['1,024 characters still fit the caption', '1024 знака помещаются в подпись'],
  'draft-separate': ['One more character splits the message', 'Один лишний знак разделяет сообщение'],
  'roster-all': ['Eight learners, four attempts to review', 'В группе восемь человек. Готовы четыре работы'],
  'roster-waiting': ['Two learners have yet to start', 'Двое ещё не приступили к заданию'],
  'roster-active': ['Two attempts are still in progress', 'Две попытки ещё не завершены'],
  'roster-complete': ['Four attempts are ready for review', 'Четыре работы готовы к разбору'],
}

const printLayout = `
  :root { background: #e9efff }
  body { width: 1200px; height: 630px }
  header.wrap { position: absolute; top: 57px; left: 58px; border: 0; min-height: 0; width: auto }
  .brand { font-size: 1.55rem }
  .mark { width: 42px; padding: 10px 8px; border-radius: 12px }
  #language, .github, .walkthrough, .related, footer.wrap, .actions, .source, .sharing, .copy > p:not([class]) {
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
        await page.goto(new URL(prefix + slug + '/index.html', pages).href)
        await page.addStyleTag({ content: printLayout })
        const panels = await page.locator('.screen').evaluateAll(nodes =>
          nodes.map(panel => [panel.id, panel.dataset.png.split('/').pop()]))
        if (!panels.length) throw new Error('No shareable results for ' + slug)
        for (const [id, name] of panels) {
          if (!/^[a-z][a-z_-]+-(ru|en)\.png$/.test(name)) throw new Error('Invalid image name for ' + id)
          await page.locator(`a[aria-controls="${id}"]`).click()
          await page.mouse.move(0, 0)
          if (!titles[id]) throw new Error('Missing card title for ' + id)
          await page.evaluate(async title => {
            document.querySelector('.brand').lastChild.textContent = 'github.com/chidori31'
            document.querySelector('h1').textContent = title
            await document.fonts.ready
            window.scrollTo(0, 0)
          }, titles[id][lang === 'ru' ? 1 : 0])
          const ready = await page.evaluate(id => {
            const fits = selector => {
              const box = document.querySelector(selector).getBoundingClientRect()
              return box.left >= 0 && box.right <= innerWidth && box.top > 24 && box.bottom < innerHeight - 24
            }
            return document.getElementById(id).offsetHeight > 0 && fits('.lab') && fits('.copy')
              && document.querySelector('.copy').getBoundingClientRect().bottom < 522
              && document.documentElement.scrollWidth === innerWidth
              && document.documentElement.scrollHeight === innerHeight
          }, id)
          if (!ready) throw new Error('Review card layout: ' + name)
          await page.screenshot({ path: fileURLToPath(new URL(name, cards)), animations: 'disabled' })
        }
      }
    }
  } finally {
    await browser.close()
  }
}
