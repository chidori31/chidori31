import { readFileSync } from 'node:fs'

const data = JSON.parse(readFileSync(new URL('./observations.json', import.meta.url), 'utf8'))
const repo = 'https://github.com/chidori31'
const site = 'https://chidori31.github.io'
const base = site + '/chidori31/'
const rb = site + '/runbend/'
const di = repo + '/document-intelligence/blob/release/document-intelligence/'
const timer = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
const percent = (s, max) => (s * 100 / max).toFixed(2) + '%'
const lines = values => values.join('\n')
const mark = '<span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>'
const external = '<span aria-hidden="true">↗</span>'
const link = (url, label, cls = '') => `<a class="${cls}" href="${url}">${label} ${external}</a>`

export function render(lang) {
  const ru = lang === 'ru'
  const t = (en, rus) => ru ? rus : en
  const assets = ru ? '../assets/' : 'assets/'
  const url = base + (ru ? 'ru/' : '')
  const number = n => new Intl.NumberFormat(ru ? 'ru-RU' : 'en-US').format(n)
  const money = n => number(n) + ' ₽'
  const sec = t('s', ' с')
  const title = t('CI and data checks', 'Проверка CI и данных')
  const description = t(
    'Six examples by chidori31. Replay a Vite build, reconcile orders, compare contracts, export CSV, follow a waitlist and check API writes.',
    'Шесть примеров chidori31. Разберите сборку Vite, сверьте заказы, сравните сроки, выгрузите CSV, проследите за очередью и проверьте запись через API.'
  )
  const projects = [
    ['runbend', 'Runbend', t('CI timings', 'Время сборки')],
    ['syncguard', 'SyncGuard', t('Order reconciliation', 'Сверка заказов')],
    ['documents', 'Document Intelligence', t('Source lines', 'Строки документа')],
    ['buyer', t('Buyer cabinet', 'Кабинет покупателя'), t('CSV export', 'Выгрузка CSV')],
    ['training', 'Training', t('Waitlist', 'Очередь')],
    ['campusops', 'CampusOps', t('Updates', 'Обновления')],
  ]
  const project = (index, tech, question, text, buttons, proof, demo) => {
    const [id, name] = projects[index]
    return `<section class="project" id="${id}" aria-labelledby="${id}-title">
      <div class="copy">
        <p class="project-label"><span>0${index + 1}</span> ${name}</p>
        <h2 id="${id}-title">${question}</h2>
        <p>${text}</p>
        <div class="actions">${buttons}</div>
        <p class="tech">${tech}</p>
        <div class="source">${proof}</div>
      </div>
      ${demo}
    </section>`
  }
  const download = (file, label) => `<a class="button" download href="${assets}${file}">${label} <span aria-hidden="true">↓</span></a>`
  const code = name => link(`${repo}/${name}`, t('Source', 'Код'), 'code')
  const choices = (group, legend, states, body) => `<div class="lab ${group}" data-replay>
      <nav class="chooser" aria-label="${legend}">
        ${lines(states.map(([id, name]) =>
          `<a href="#${group}-${id}" aria-controls="${group}-${id}">${name}</a>`))}
      </nav>
      <div class="screens">
        ${lines(states.map(([id, name, note]) => `<div class="screen" id="${group}-${id}">
          <h3 class="mode">${name}</h3>
          ${body(id)}
          <p class="note">${note}</p>
        </div>`))}
      </div>
      <span class="sr" role="status"></span>
    </div>`

  const runs = [
    ['mac', 'macOS', t('Windows finishes last at 3:31. A 3s delay and a 4s check bring the total to 3:38.', 'Последней финиширует Windows в 3:31. Ещё 3 с ожидания и 4 с проверки дают 3:38.')],
    ['win', 'Windows', t('Windows saves 98 seconds, but the final check still waits for macOS.', 'Windows экономит 98 с. Финальная проверка по-прежнему ждёт macOS.')],
    ['both', t('Both', 'Обе'), t('macOS finishes at 3:12. The last Ubuntu job finishes just 3 seconds earlier.', 'macOS заканчивает в 3:12. Последняя задача Ubuntu завершается всего на 3 с раньше.')],
    ['step', 'Test serve', t('Halving this step in six jobs saves 172 seconds of work. Only 51 seconds move the finish.', 'Ускорили шаг вдвое в шести задачах. Из 172 с сэкономленной работы на время сборки повлияла 51 с.')],
  ]
  const params = {
    mac: 'job=161260266265', win: 'job=161260266313',
    both: 'job=161260266265,161260266313', step: 'step=Test+serve',
  }
  const run = project(0, 'TypeScript · GitHub Actions · MIT',
    t('Which CI job is worth speeding up?', 'Какую задачу CI ускорить первой?'),
    t('Halve a job in a recorded Vite build, or halve the same step across six jobs. Compare elapsed time with the work removed.',
      'Сократите вдвое одну задачу или общий шаг шести задач в записи сборки Vite. Сравните экономию машинного времени с тем, на сколько раньше закончится сборка.'),
    link(rb, t('Open Runbend', 'Открыть Runbend'), 'button') + code('runbend'),
    link(repo + '/runbend/blob/main/docs/field-notes.md', t('Reproduce the calculation', 'Проверить расчёт')) +
      t(' · Recorded start delays stay fixed.', ' · Модель сохраняет задержки старта.'),
    choices('ci', t('Halve one job, two jobs or a step', 'Ускорить вдвое задачу, две задачи или шаг'), runs, id => {
      const row = data.runs[id]
      const names = ['macOS', 'Windows', 'Ubuntu¹']
      const href = rb + '#demo=vite&amp;' + params[id] + '&amp;cut=50'
      return `<div class="small-head"><span>vitejs/vite · CI</span>${link(href, t('Full replay', 'Все задачи'))}</div>
        <div class="times" data-summary>
          <div><small>${t('Recorded', 'Запись')}</small><strong>${timer(row.observed)}</strong></div>
          <div><small>${t('Projected', 'Прогноз')}</small><strong>${timer(row.projected)}</strong></div>
          <div><small>${t('Saved', 'Выигрыш')}</small><strong>${row.saved}${sec}</strong></div>
        </div>
        <div class="tracks">
          ${lines(row.rows.map(([start, end, finish], i) =>
            `<div class="track"><span>${names[i]}</span><div class="rail" aria-hidden="true"><i style="left:${percent(start, row.observed)};width:${percent(end - start, row.observed)}"><b style="width:${percent(finish - start, end - start)}"></b></i></div><span>${timer(finish)}</span></div>`))}
        </div>
        <div class="caption"><span>${t('3 of 9 jobs · ¹Node 22', '3 из 9 задач · ¹Node 22')}</span><span>${t('Total job time', 'Сумма по задачам')} −${row.workSaved}${sec}</span></div>`
    }))

  const steps = [
    ['baseline', t('Mismatch', 'Расхождения'), t('Deal 5821 has no order. The order for 5823 is ₽10,000 short. Both differences count.', 'У сделки 5821 нет заказа. В заказе по сделке 5823 не хватает 10 000 ₽. В сумму вошли оба расхождения.')],
    ['outage', t('1C outage', 'Сбой 1С'), t('1C returns HTTP 503. With no fresh checks, the two earlier findings stay open.', '1С отвечает HTTP 503. Сверить сделки заново не удалось. Два прежних инцидента остаются открытыми.')],
    ['healthy', t('Recovery', 'Восстановление'), t('1C responds again. All three orders match, so the two incidents can close.', '1С снова отвечает. Все три заказа совпали со сделками, оба инцидента закрыты.')],
  ]
  const sync = project(1, 'Python · FastAPI · PostgreSQL · MIT',
    t('What happens when 1C goes offline?', 'Что покажет сверка при сбое 1С?'),
    t('Follow three won Bitrix24 deals through a reconciliation, an outage and recovery. Each view is a snapshot from local REST and OData simulators with synthetic data.',
      'Проследите за тремя сделками Битрикс24 до сбоя 1С, во время него и после восстановления. Данные учебные. Результаты получены на локальном стенде с симуляторами REST и OData.'),
    link(repo + '/SyncGuard/blob/main/' + t('README.en.md', 'README.md'), t('Run with Docker', 'Запуск в Docker'), 'button') + code('SyncGuard'),
    link(repo + '/SyncGuard/blob/main/docs/images/missing-order.png', t('Inspect deal 5821', 'Разбор сделки 5821')),
    choices('checks', t('Reconciliation snapshots', 'Состояния сверки'), steps, id => {
      const check = data.checks[id]
      const rows = id === 'outage' ? data.checks.baseline.rows : check.rows
      const labels = {
        missing_target: t('Missing', 'Нет заказа'),
        wrong_amount: '−' + money(10000),
        healthy_match: t('Matched', 'Совпало'),
      }
      return `<div class="small-head"><span>Bitrix24 → 1C</span><strong class="status ${id}">${check.status}</strong></div>
        <div class="metrics" data-summary>
          <div><small>${t('Value at risk', 'Сумма под риском')}</small><strong>${money(check.risk)}</strong></div>
          <div><small>${t('Open incidents', 'Инциденты')}</small><strong>${check.open}</strong></div>
          <div><small>${t('Checked', 'Проверено')}</small><strong>${check.checked}/3</strong></div>
        </div>
        <table>
          <caption class="sr">${t('Comparison by deal', 'Сверка по сделкам')}</caption>
          <thead><tr><th>${t('Deal', 'Сделка')}</th><th>Bitrix24</th><th>1C</th><th>${t('Result', 'Итог')}</th></tr></thead>
          <tbody>${lines(rows.map(([key, amount, order, outcome]) =>
            `<tr><th scope="row">${key}</th><td>${money(amount)}</td><td>${id === 'outage' || order == null ? '—' : money(order)}</td><td class="${id === 'outage' ? 'unknown' : outcome}">${id === 'outage' ? 'HTTP 503' : labels[outcome]}</td></tr>`))}</tbody>
        </table>`
    }))

  const versions = [
    ['conflict', t('15 days', '15 дней'), t('Both sources specify working days after signing. The counts disagree.', 'В обоих файлах указаны рабочие дни после подписания. Их количество различается.')],
    ['consistent', t('10 days', '10 дней'), t('The annex now says 10 working days. The recognized terms agree.', 'В приложении теперь указано 10 рабочих дней. Распознанные условия совпадают.')],
    ['ambiguous', t('Unclear', 'Без типа'), t('The annex says 10 days without saying whether they are working days.', 'В приложении указано 10 дней без уточнения, рабочие они или календарные.')],
    ['insufficient_evidence', t('No annex', 'Нет файла'), t('One document alone cannot establish agreement. The report withholds source text.', 'Для сравнения нужен второй документ. В Markdown-отчёте нет исходного текста.')],
  ]
  const documents = project(2, 'Python · SQLite FTS5 · Tesseract',
    t('Where do the delivery terms disagree?', 'Где расходятся сроки поставки?'),
    t('Compare the same contract with different versions of its annex. The local CLI reports matching lines in Russian and can flag differences in CI. These examples use synthetic documents.',
      'Сравните один договор с разными версиями приложения. Локальная утилита находит строки со сроками и может остановить проверку CI. Все документы учебные.'),
    download('terms-report.md', t('Sample report · MD', 'Пример отчёта · MD')) + code('document-intelligence'),
    link(di + t('README.en.md', 'README.md'), t('Try the two text files', 'Повторить на двух файлах')),
    choices('terms', t('Choose the annex wording', 'Выбрать версию приложения'), versions, id => {
      const example = data.terms[id]
      return `<div class="small-head" data-summary><strong class="status ${id}">${id}</strong><span>exit ${example.exitCode}</span></div>
        <div class="papers">${example.terms.length ? lines(example.terms.map(([file, loc, term, anchor]) =>
          `<div class="paper"><div>${file === 'annex' && id !== 'conflict' ? t('annex.txt · edited', 'annex.txt · правка') : link(di + 'examples/' + file + '.txt#L' + loc.split(':')[1], file + '.txt')} <span>${loc}</span></div>
          <p lang="ru">Срок поставки: <mark>${term}</mark> ${anchor}.</p></div>`)) :
          `<div class="paper lone"><b>${t('1 of 2 documents', '1 из 2 документов')}</b><p>${t('The annex is missing. Import a second document to compare terms.', 'Приложение отсутствует. Добавьте второй документ со сроком поставки.')}</p></div>`}</div>`
    }))

  const filters = [
    ['all', t('Both lines', 'Две позиции'), t('Only the first line has a price. The full invoice still totals ₽131,786.', 'Цена есть только у первой строки. В исходном счёте по-прежнему 131 786 ₽.')],
    ['priced', t('Priced', 'Подобраны'), t('Six fittings at ₽980 each add up to ₽5,880.', 'Шесть тройников по 980 ₽ стоят 5 880 ₽.')],
    ['pending', t('Pending', 'Ждут подбора'), t('Four fittings have no confirmed price. Their CSV amount is blank.', 'Для четырёх тройников цена пока неизвестна. В CSV ячейка суммы останется пустой.')],
  ]
  const buyer = project(3, 'JavaScript · CSS · HTML',
    t('Which items are on the invoice?', 'Какие товары вошли в счёт?'),
    t('The sample order has ten lines. Search for “тройник” in the full app, or filter the two matching fittings here. The CSV preserves unknown prices as blank fields.',
      'В учебной заявке десять позиций. Найдите «тройник» в кабинете или переключите фильтр для двух найденных товаров здесь. В CSV сохраняются пустые ячейки для неизвестных цен.'),
    link(site + '/buyer-cabinet/', t('Open the order', 'Открыть заявку'), 'button') + code('buyer-cabinet'),
    `<a download href="${assets}tees.csv">${t('Download both rows · CSV', 'Скачать обе строки · CSV')} ↓</a>`,
    choices('order', t('Filter the two matching items', 'Фильтр двух найденных товаров'), filters, id => {
      const rows = data.order.filter(([, , sku]) => id === 'all' || (id === 'priced') === Boolean(sku))
      const total = rows.reduce((sum, item) => sum + (item[3] ?? 0), 0)
      return `<div class="small-head"><span>№ 853933</span><span lang="ru">«тройник»</span></div>
        <div class="items">${lines(rows.map(([name, qty, sku, amount]) =>
          `<div class="item"><div><b lang="ru">${name}</b><small>${sku ?? t('Pending', 'Ждёт подбора')} · ${qty} ${t('pcs', 'шт.')}</small></div><b>${amount == null ? '—' : money(amount / 100)}</b></div>`))}</div>
        <div class="subtotal" data-summary><span>${t('Priced subtotal', 'По подобранным')}</span><strong>${total ? money(total / 100) : '—'}</strong></div>`
    }))

  const queueStates = [
    ['full', t('One seat', 'Одно место'), t('A has confirmed the only seat. B signed up before C, so B is first in line.', 'Участник A подтвердил единственное место. B записался раньше C и стоит первым в очереди.')],
    ['promoted', t('A cancels', 'A отменяет'), t('The cancellation and the new reservation commit together. B gets the seat and C moves up.', 'Отмена и передача места проходят в одной транзакции. Место достаётся B, а C становится первым в очереди.')],
    ['confirmed', t('B confirms', 'B подтверждает'), t('A confirmation changes the booking status. The seat count stays at one.', 'B подтвердил участие. Количество занятых мест осталось прежним.')],
    ['return', t('A returns', 'A вернулся'), t('A signs up again and joins the back of the line. C keeps the first position.', 'A записался повторно и встал в конец очереди. Теперь C получит место первым.')],
  ]
  const booking = repo + '/training-booking-system'
  const training = project(4, 'Next.js · TypeScript · PostgreSQL',
    t('Who gets the last seat?', 'Кому достанется место?'),
    t('Three people sign up for a one-seat class. Follow a cancellation, a confirmation and a new booking using snapshots from three synthetic accounts.',
      'Три человека записываются на занятие с одним местом. Проследите за отменой, подтверждением и новой записью на примере трёх тестовых аккаунтов.'),
    link(booking + '/blob/main/' + t('README.en.md', 'README.md'), t('Try in two windows', 'Демо в двух окнах'), 'button') + code('training-booking-system'),
    link(booking + '/blob/main/tests/booking.test.mjs', t('Ten simultaneous requests for one place', 'Тест с десятью заявками на одно место')),
    choices('queue', t('Waitlist timeline', 'Изменения очереди'), queueStates, id => {
      const state = data.queue[id]
      const labels = {
        RESERVED: t('Reserved', 'Место получено'),
        CONFIRMED: t('Confirmed', 'Подтверждено'),
        WAITLISTED: t('Waiting', 'В очереди'),
      }
      return `<div class="small-head"><span>${t('Mobility', 'Мобильность')} · 09:00</span><span>${t('Booked', 'Занято')} ${state.occupied}/${state.capacity}</span></div>
        <table data-summary>
          <caption class="sr">${t('Waitlist after this step', 'Очередь после действия')}</caption>
          <thead><tr><th>${t('Member', 'Участник')}</th><th>${t('Status', 'Статус')}</th><th>${t('Position', 'В очереди')}</th></tr></thead>
          <tbody>${lines(state.participants.map(([status, position], i) =>
            `<tr><th scope="row">${['A', 'B', 'C'][i]}</th><td class="${status ?? 'unknown'}">${labels[status] ?? t('No booking', 'Нет записи')}</td><td>${position ?? '—'}</td></tr>`))}</tbody>
        </table>`
    }))

  const patchStates = [
    ['omit', t('Omit', 'Пропуск'), t('An empty patch leaves the existing owner and serial number intact.', 'Пустой запрос оставил владельца и серийный номер без изменений.')],
    ['clear', t('Clear owner', 'Снять привязку'), t('The owner is optional. Passing null clears the assignment and leaves the other fields alone.', 'Устройство может не иметь владельца. Значение null снимает привязку, остальные поля сохраняются.')],
    ['required', t('Null status', 'Статус null'), t('Status is required. The API rejects null and keeps the original row.', 'Статус обязателен. API отклоняет null и сохраняет прежнюю запись.')],
    ['conflict', t('Duplicate', 'Дубликат'), t('Another device uses LAB-2. The database rejects the edit and the owner stays assigned.', 'Номер LAB-2 уже занят. База отклоняет изменение, и привязка к владельцу сохраняется.')],
  ]
  const lab = repo + '/campusops-infrastructure-lab'
  const campus = project(5, 'Python · FastAPI · SQLAlchemy · PostgreSQL',
    t('Which changes survive a failed update?', 'Что сохранится после ошибки?'),
    t('Each request starts with the same assigned laptop. Change one or two fields and inspect the next GET response from a local API test.',
      'Перед каждым запросом ноутбук закреплён за сотрудником. Измените одно или два поля и проверьте ответ следующего GET на локальном стенде.'),
    link(lab + '/blob/main/tests/test_patch.py', t('Read the tests', 'Посмотреть тесты'), 'button') + code('campusops-infrastructure-lab'),
    link(lab + '/blob/main/' + t('README.en.md', 'README.md'), t('Run the isolated test stack', 'Поднять тестовый стенд')),
    choices('patch', t('Device update cases', 'Изменение устройства'), patchStates, id => {
      const result = data.patch[id]
      const body = JSON.stringify(result.request, null, 2).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
      return `<div data-summary>
          <div class="small-head"><span>PATCH /devices/{id}</span><b class="status${result.code === 200 ? ' healthy' : ''}">HTTP ${result.code}</b></div>
          <pre><code>${body}</code></pre>
          <table>
            <caption class="sr">${t('Stored values after the request', 'Значения после запроса')}</caption>
            <thead><tr><th>${t('Serial', 'Номер')}</th><th>${t('Status', 'Статус')}</th><th>${t('Owner', 'Владелец')}</th></tr></thead>
            <tbody><tr><th scope="row">${result.serial}</th><td>${result.status}</td><td>${result.assigned ? t('Assigned', 'Назначен') : t('None', 'Нет')}</td></tr></tbody>
          </table>
        </div>`
    }))

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · chidori31</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="en" href="${base}">
  <link rel="alternate" hreflang="ru" href="${base}ru/">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${title} · chidori31">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${base}assets/preview.png">
  <meta property="og:image:alt" content="Runbend · SyncGuard · Document Intelligence · Buyer cabinet · Training · CampusOps">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#f7f8fb">
  <link rel="icon" href="${assets}icon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${assets}style.css">
  <script defer src="${assets}app.js"></script>
</head>
<body id="top">
  <a class="skip" href="#runbend">${t('Skip to projects', 'К проектам')}</a>
  <header class="wrap">
    <a class="brand" href="#top">${mark}chidori31</a>
    <a id="language" lang="${t('ru', 'en')}" hreflang="${t('ru', 'en')}" href="${t('ru/', '../')}">${t('По-русски', 'English')}</a>
    ${link(repo, 'GitHub', 'github')}
  </header>
  <main class="wrap">
    <div class="intro">
      <h1>${t('Developer tools<br>for <em>CI and data.</em>', 'Инструменты<br>для <em>CI и данных.</em>')}</h1>
      <div class="index">
        <p>${t('Explore six projects in your browser. Switch between scenarios, check the results and follow the links to the code.', 'Сравните результаты разных сценариев и откройте код проекта. Все шесть примеров работают в браузере.')}</p>
        <nav aria-label="${t('Projects', 'Проекты')}">${lines(projects.map(([id, name], i) =>
          `<a href="#${id}"><span>0${i + 1}</span>${name}</a>`))}</nav>
      </div>
    </div>
    ${lines([run, sync, documents, buyer, training, campus])}
  </main>
  <footer class="wrap">
    <a class="brand" href="#top">${mark}chidori31</a>
    ${link(repo + '/chidori31/blob/main/EXAMPLES.md', t('Data and methods', 'Данные и методика'))}
    <a href="${assets}FONT-LICENSE.txt">Golos Text · OFL</a>
    <a href="#top">${t('Back to top', 'Наверх')} ↑</a>
  </footer>
</body>
</html>
`
}
