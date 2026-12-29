import { readFileSync } from 'node:fs'

const results = JSON.parse(readFileSync(new URL('./syncguard-checks.json', import.meta.url), 'utf8'))
const repo = 'https://github.com/chidori31/SyncGuard'
const revision = '082476cda42a2e240150f259fd5a3725787a746f'
const base = 'https://chidori31.github.io/chidori31/'
const path = 'syncguard/deadlines/'

export function deadlinesUrl(lang) {
  return base + (lang === 'ru' ? 'ru/' : '') + path
}

// All decisions, deadlines and totals are snapshots from the Python rule.
// The small static table is also available without JavaScript.
export function deadlines(lang) {
  const ru = lang === 'ru'
  const t = (en, russian) => ru ? russian : en
  const other = t('ru', 'en')
  const assets = t('../../assets/', '../../../assets/')
  const title = t('The amounts match. Was the order on time?', 'Сумма совпала. А срок?')
  const description = t(
    'Change the time limit for a Bitrix24 deal to appear in 1C. Explore seven synthetic examples and compare the results of the SyncGuard Python rule.',
    'Меняйте срок появления заказа в 1С после закрытия сделки в Битрикс24. Сравните результаты проверки SyncGuard на семи учебных примерах.'
  )
  const labels = {
    delay: t('Order after six minutes', 'Заказ через шесть минут'),
    pending: t('Two minutes without an order', 'Две минуты без заказа'),
    healthy: t('Three orders in two minutes', 'Три заказа за две минуты'),
    baseline: t('Missing order + wrong amount', 'Нет заказа и разная сумма'),
    duplicate: t('Two orders for one deal', 'Два заказа на одну сделку'),
    wrong_amount: t('Order short by ₽10,000', 'Заказ на 10 000 ₽ меньше'),
    outage: t('1C unavailable', '1С недоступна'),
  }
  const descriptions = {
    delay: t('One order arrived a minute late.', 'Один заказ опоздал на минуту.'),
    pending: t('Three minutes left to receive the order.', 'До срока ещё три минуты.'),
    healthy: t('Every order matches and arrived on time.', 'Все суммы и сроки совпали.'),
    baseline: t('A missing ₽184,000 order plus a ₽10,000 difference.', 'Нет заказа на 184 000 ₽, по другой сделке разница в 10 000 ₽.'),
    duplicate: t('Two orders point to deal 5821.', 'Два заказа ссылаются на сделку 5821.'),
    wrong_amount: t('Deal 5823 is for ₽100,000. The order is for ₽90,000.', 'По сделке 5823 ждали 100 000 ₽, в заказе 90 000 ₽.'),
    outage: t('No new observations or total.', 'Нет новых наблюдений и суммы.'),
  }
  const examples = Object.entries(labels)
  const rows = examples.map(([key, name]) => {
    const check = results.scenarios[key].checks.find(c => c.limit === results.default)
    const formatted = check && new Intl.NumberFormat(ru ? 'ru-RU' : 'en-US').format(Number(check.total))
    return `<tr><th scope="row">${name}</th><td>${check ? t('₽' + formatted, formatted + ' ₽') : '—'}</td><td>${descriptions[key]}</td></tr>`
  })
  const dealLink = (hash, text) => `<a class="example" href="#${hash}">${text}</a>`
  const plotRow = (id, name) => `<div class="track" id="${id}">
              <span>${name}</span><div aria-hidden="true"><i></i></div><b></b>
            </div>`
  const target = t('Order time', 'Заказ')
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · SyncGuard</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${deadlinesUrl(lang)}">
  <link rel="alternate" hreflang="en" href="${deadlinesUrl('en')}">
  <link rel="alternate" hreflang="ru" href="${deadlinesUrl('ru')}">
  <link rel="alternate" hreflang="x-default" href="${deadlinesUrl('en')}">
  <meta property="og:url" content="${deadlinesUrl(lang)}">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="${t('en_US', 'ru_RU')}">
  <meta property="og:site_name" content="chidori31">
  <meta property="og:title" content="${title} · SyncGuard">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${base}assets/deadlines-${lang}.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${t('A five-minute limit, an order after six minutes and no amount mismatch.', 'Лимит пять минут, заказ пришёл через шесть, расхождение в сумме 0 ₽.')}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/svg+xml" href="${assets}icon.svg">
  <link rel="stylesheet" href="${assets}deadlines.css">
  <script defer src="${assets}deadlines.js"></script>
</head>
<body>
  <a class="skip" href="#main">${t('Skip to the example', 'К примеру')}</a>
  <header>
    <a class="brand" href="../"><span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>SyncGuard</a>
    <a id="language" lang="${other}" hreflang="${other}" href="${ru ? '../../../' + path : '../../ru/' + path}">${t('По-русски', 'English')}</a>
    <a class="source" href="${repo}">GitHub <span aria-hidden="true">↗</span></a>
  </header>
  <main id="main">
    <div class="intro">
      <p class="eyebrow">${t('Bitrix24 → 1C', 'Битрикс24 → 1С')} <span>${t('Synthetic examples', 'Учебные данные')}</span></p>
      <h1>${title}</h1>
      <p>${t('In the first example a ₽184,000 deal closes at 09:00. The order arrives at 09:06. Move the limit from five to six minutes to see when the warning clears.', 'В первом примере сделку на 184 000 ₽ закрыли в 09:00. В 09:06 пришёл заказ на ту же сумму. Измените лимит с пяти до шести минут и проверьте результат.')}</p>
    </div>
    <section class="explorer" hidden aria-label="${t('Try different limits', 'Проверка с разными сроками')}">
      <div class="controls">
        <label for="scenario">${t('Example', 'Сценарий')}
          <select id="scenario">
            ${examples.map(([key, name]) => `<option value="${key}">${name}</option>`).join('\n            ')}
          </select>
        </label>
        <div class="dial">
          <label for="limit">${t('Allowed time', 'Допустимое время')}</label>
          <strong id="minutes"></strong>
          <div class="range">
            <button type="button" id="minus" aria-label="${t('Subtract one minute', 'Уменьшить на минуту')}">−</button>
            <input id="limit" type="range" min="1" max="11" step="1" value="5">
            <button type="button" id="plus" aria-label="${t('Add one minute', 'Увеличить на минуту')}">+</button>
          </div>
        </div>
        <button type="button" id="reset">${t('Reset', 'Сбросить')}</button>
      </div>
      <div id="board">
        <div class="ledger">
          <div class="summary">
            <div>${t('Value at risk', 'Под риском')}<strong id="total"></strong></div>
            <div>${t('Violations', 'Нарушения')}<strong id="count"></strong></div>
            <div>${t('Pending', 'Ожидают')}<strong id="waiting"></strong></div>
          </div>
          <table class="deals">
            <caption>${t('Select a deal to see its timing.', 'Выберите сделку, чтобы увидеть расчёт.')}</caption>
            <thead><tr>
              <th scope="col">${t('Deal', 'Сделка')}</th>
              <th scope="col">${t('Result', 'Результат')}</th>
              <th scope="col">${t('At risk', 'Под риском')}</th>
            </tr></thead>
            <tbody>
              ${[0, 1, 2].map(() => `<tr><th scope="row"><button type="button" aria-controls="detail"></button></th><td><span></span></td><td></td></tr>`).join('\n              ')}
            </tbody>
          </table>
        </div>
        <div class="timeline" id="detail">
          <div class="stamp"><h2 id="focus-deal"></h2><code id="outcome"></code></div>
          <div class="amounts"><span>${t('Bitrix24', 'Битрикс24')} <b id="deal-amount"></b></span><span>1${t('C', 'С')} <b id="order-amount"></b></span></div>
          <p id="start"></p>
          <div class="chart">
            ${plotRow('deadline', t('Deadline', 'Срок'))}
            ${plotRow('arrival', target)}
            ${plotRow('inspection', t('Check', 'Проверка'))}
          </div>
          <p id="reason"></p>
        </div>
      </div>
      <div id="unavailable" hidden>
        <code>UNKNOWN</code>
        <h2>${t('1C did not respond with order data', '1С не вернула данные о заказах')}</h2>
        <p>${t('This example simulates an unavailable service. SyncGuard stops before applying the rule. There is no new total. A previous incident stays open in the full app until a fresh check resolves it.', 'В этом примере 1С недоступна. SyncGuard останавливается до проверки сделок. Новую сумму определить нельзя. В полной версии открытые инциденты сохраняются до успешной повторной сверки.')}</p>
        <a href="../#checks-outage">${t('See the two incidents during an outage', 'Какие два инцидента остались открытыми')} →</a>
      </div>
      <div class="actions">
        <button type="button" id="share">${t('Copy example link', 'Скопировать ссылку')}</button>
        <span id="feedback" role="status"></span>
        <input id="manual" readonly hidden aria-label="${t('Copy this link manually', 'Скопируйте ссылку вручную')}">
        <a href="${repo}/blob/${revision}/backend/app/rules.py">${t('Read the Python rule', 'Открыть правило на Python')} ↗</a>
      </div>
      <span class="sr" id="notice" role="status" aria-atomic="true"></span>
    </section>
    <section class="guide" aria-labelledby="explain">
      <h2 id="explain">${t('Three ways to get ₽0', 'Три разных результата с суммой 0 ₽')}</h2>
      <p>${t('With the default five-minute limit, all three cases have zero monetary risk. Only one has three confirmed matches. An unavailable service is different again. It produces no total.', 'При стандартном лимите в пять минут в трёх примерах сумма под риском равна нулю. Только в одном из них все три заказа пришли вовремя. Когда 1С недоступна, суммы вообще нет.')}</p>
      <div class="shortcuts" hidden>
        ${dealLink('delay-5-5821', t('Late order', 'Заказ опоздал'))}
        ${dealLink('pending-5-5821', t('Still waiting', 'Срок ещё не истёк'))}
        ${dealLink('healthy-5-5821', t('All matched', 'Всё совпало'))}
        ${dealLink('outage', t('Outage', 'Сбой 1С'))}
      </div>
      <p>${t('At the exact deadline, a matching order counts as on time. If the lookup is complete and no order exists, the missing order already counts as a violation.', 'Заказ на нужную сумму, созданный в момент истечения срока, считается своевременным. Если в тот же момент полный поиск не нашёл заказ, правило уже фиксирует нарушение.')}</p>
      <div class="shortcuts" hidden>
        ${dealLink('delay-6-5821', t('Arrival at the limit', 'Успели ровно в срок'))}
        ${dealLink('pending-2-5821', t('Missing at the limit', 'К сроку заказа нет'))}
      </div>
      <noscript><p>${t('The table below works without scripts. Enable JavaScript to change the limit.', 'Ниже приведены результаты при лимите пять минут. Чтобы изменить срок, включите JavaScript.')}</p></noscript>
      <details>
        <summary>${t('All seven examples with a five-minute limit', 'Все семь примеров при лимите пять минут')}</summary>
        <table class="compare">
          <thead><tr><th scope="col">${t('Example', 'Сценарий')}</th><th scope="col">${t('At risk', 'Под риском')}</th><th scope="col">${t('Result', 'Результат')}</th></tr></thead>
          <tbody>
            ${rows.join('\n            ')}
          </tbody>
        </table>
      </details>
      <p class="method">${t('These are independent checks of synthetic data at 09:10 UTC. This page displays recorded Python results. It makes no calls to a CRM or ERP and keeps no incident history.', 'Для каждого примера время проверки зафиксировано на 09:10 UTC. Страница показывает записанные результаты Python. Запросов к Битрикс24 и 1С нет. История инцидентов здесь не ведётся.')}</p>
      <nav aria-label="${t('Reproduce the example', 'Повторить проверку')}">
        <a href="${repo}/blob/${revision}/backend/app/scenarios.py">${t('Fixtures', 'Исходные примеры')}</a>
        <a href="${repo}/blob/main/${t('README.en.md#try-the-rules-without-docker', 'README.md#сверка-без-docker')}">${t('Run with Python', 'Запустить на Python')}</a>
        <a download href="${assets}syncguard.zip">${t('Download both languages (ZIP)', 'Скачать обе версии (ZIP)')}</a>
        <a href="https://github.com/chidori31/chidori31/blob/main/EXAMPLES.md#syncguard-deadlines">${t('Method and data', 'Методика и данные')}</a>
      </nav>
    </section>
  </main>
  <footer>
    <a href="../">← SyncGuard</a><a href="../../">${t('All eight projects', 'Все восемь проектов')} →</a>
  </footer>
  <script type="application/json" id="observations">${JSON.stringify(results).replaceAll('<', '\\u003c')}</script>
</body>
</html>
`
}
