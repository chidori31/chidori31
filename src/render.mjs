import { readFileSync } from 'node:fs'

import { guides } from './guides.mjs'
import { deadlinesUrl } from './deadlines.mjs'
import { clockUrl } from './clock.mjs'

const data = JSON.parse(readFileSync(new URL('./observations.json', import.meta.url), 'utf8'))
const samples = JSON.parse(readFileSync(new URL('./samples.json', import.meta.url), 'utf8'))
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

export const slugs = Object.keys(guides(en => en))
export const pageUrl = (lang, slug = '') => base + (lang === 'ru' ? 'ru/' : '') + (slug ? slug + '/' : '')

// Keep existing preview URLs stable. Other panels get a file named after their own anchor.
const previews = {
  'ci-win': 'runbend', 'checks-outage': 'syncguard', 'terms-conflict': 'documents',
  'order-all': 'buyer', 'queue-promoted': 'training', 'patch-conflict': 'campusops',
  'draft-separate': 'news', 'roster-complete': 'vsm',
}
const image = (id, lang) => 'cards/' + (previews[id] ?? id) + '-' + lang + '.png'

export function render(lang, only = '') {
  if (only && !slugs.includes(only)) throw new RangeError('Unknown project')
  const ru = lang === 'ru'
  const t = (en, rus) => ru ? rus : en
  const assets = (only ? '../' : '') + (ru ? '../assets/' : 'assets/')
  const url = pageUrl(lang, only)
  const suffix = only ? only + '/' : ''
  const guide = guides(t)[only]
  const level = only ? 'h1' : 'h2'
  const sublevel = only ? 'h2' : 'h3'
  const number = n => new Intl.NumberFormat(ru ? 'ru-RU' : 'en-US').format(n)
  const money = n => number(n) + ' ₽'
  const sec = t('s', ' с')
  const title = t('GitHub Actions, Python and TypeScript demos', 'Демо GitHub Actions, Python и TypeScript')
  const description = guide?.description ?? t(
    'Eight projects by chidori31. Replay a Vite build, reconcile orders, check a contract or follow a queue. Try 30 cases with links to the code.',
    'Восемь проектов chidori31. Разберите сборку Vite, сверьте заказы, сравните сроки и проверьте работу очереди. 30 примеров со ссылками на код.'
  )
  const projects = [
    ['runbend', 'Runbend', t('Vite and the GitHub Actions critical path', 'Критический путь Vite в GitHub Actions')],
    ['syncguard', 'SyncGuard', t('Reconcile Bitrix24 deals with 1C orders', 'Сверка сделок Битрикс24 с заказами 1С')],
    ['documents', 'Document Intelligence', t('Compare delivery terms', 'Сроки в договоре и приложении')],
    ['buyer', t('Buyer cabinet', 'Кабинет покупателя'), t('Filter an order and export CSV', 'Фильтр заказа и выгрузка CSV')],
    ['training', 'Training', t('Booking, waitlists and calendar downloads', 'Запись, очередь и экспорт в календарь')],
    ['campusops', 'CampusOps', t('PATCH, null and conflicting serials', 'PATCH, null и конфликт серийных номеров')],
    ['news', 'University News', t('Preview Telegram, MAX and VK posts', 'Анонсы для Telegram, MAX и VK')],
    ['vsm', t('VSM Training', 'ВСМ'), t('Review group progress and scores', 'Прогресс группы и проверка попыток')],
  ]
  const index = projects.findIndex(([id]) => id === only)
  const selected = projects[index]
  const project = (index, tech, question, text, buttons, proof, demo) => {
    const [id, name] = projects[index]
    return `<section class="project" id="${id}" aria-labelledby="${id}-title" data-permalink="${pageUrl(lang, id)}">
      <div class="copy">
        <p class="project-label"><span>0${index + 1}</span> ${name}</p>
        <${level} id="${id}-title">${question}</${level}>
        <p>${text}</p>
        <div class="actions">${buttons}${only ? '' : `<a class="case-link" href="${id}/">${t('Walkthrough','Разбор')} →</a>`}</div>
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
        ${lines(states.map(([id, name, note]) => `<div class="screen" id="${group}-${id}" data-png="${assets}${image(group + '-' + id, lang)}">
          <${sublevel} class="mode">${name}</${sublevel}>
          ${body(id)}
          <p class="note">${note}</p>
        </div>`))}
      </div>
      <span class="sr" role="status"></span>
      <div class="sharing" hidden>
        <button type="button" class="copy-link">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M10 13.9a5 5 0 0 0 7.3.2l3-3a5 5 0 0 0-7.1-7.1l-1.6 1.6M14 10a5 5 0 0 0-7.3-.2l-3 3a5 5 0 0 0 7.1 7.1l1.6-1.6"/></svg>
          <span>${t('Copy link', 'Копировать ссылку')}</span>
        </button>
        <a class="save-image" download>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>
          ${t('Save PNG', 'Скачать PNG')}
        </a>
        <input type="text" aria-label="${t('Copy this link manually', 'Скопируйте ссылку вручную')}" readonly hidden>
      </div>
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
    link(rb + '#demo=vite&amp;job=161260266265&amp;cut=50&amp;a_job=161260266313&amp;a_cut=50', t('Compare two jobs', 'Сравнить задачи'), 'button') + code('runbend'),
    link(rb + 'rank/' + t('', 'ru/'), t('Try your CI from one public link', 'Проверить свой CI по ссылке')) + ' · ' +
      link(rb + 'series/' + t('', 'ru/'), t('Next 11 Vite runs', 'Следующие 11 запусков Vite')) +
      t(' · Recorded delays stay fixed. ', ' · Модель сохраняет задержки старта. ') +
      link(repo + '/runbend/blob/main/docs/field-notes.md', t('Method', 'Методика')),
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
    link(deadlinesUrl(lang), t('Change the time limit', 'Изменить срок'), 'button') + code('SyncGuard'),
    link(repo + '/SyncGuard/blob/main/' + t('README.en.md', 'README.md'), t('Run with Docker', 'Запуск в Docker')) + ' ' +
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
    ['insufficient_evidence', t('No annex', 'Нет файла'), t('One document alone cannot establish agreement. The report withholds source text.', 'Для сравнения нужен второй документ. Отчёт скрывает исходный текст.')],
  ]
  const documents = project(2, 'Python · SQLite FTS5 · Tesseract',
    t('Where do the delivery terms disagree?', 'Где расходятся сроки поставки?'),
    t('Compare the same contract with different versions of its annex. The local CLI reports matching lines in Russian and can flag differences in CI. These examples use synthetic documents.',
      'Сравните один договор с разными версиями приложения. Локальная утилита находит строки со сроками и может остановить проверку CI. Все документы учебные.'),
    download('terms-report.md', t('10 vs 15 days · MD', '10 и 15 дней · MD')) + code('document-intelligence'),
    link(di + t('README.en.md', 'README.md'), t('Try the two text files', 'Повторить на двух файлах')),
    choices('terms', t('Choose the annex wording', 'Выбрать версию приложения'), versions, id => {
      const example = data.terms[id]
      return `<div class="small-head" data-summary><strong class="status ${id}">${id}</strong><span>exit ${example.exitCode}</span></div>
        <div class="papers">${example.terms.length ? lines(example.terms.map(([file, loc, term, anchor]) =>
          `<div class="paper"><div>${file === 'annex' && id !== 'conflict' ? t('annex.txt · edited', 'annex.txt · правка') : link(di + 'examples/' + file + '.txt#L' + loc.split(':')[1], file + '.txt')} <span>${loc}</span></div>
          <p lang="ru">Срок поставки: <mark>${term}</mark> ${anchor}.</p></div>`)) :
          `<div class="paper lone"><b>${t('1 of 2 documents', '1 из 2 документов')}</b><p>${t('The annex is missing. Import a second document to compare terms.', 'Приложение отсутствует. Добавьте второй документ со сроком поставки.')}</p></div>`}</div>
        <div class="source"><a download href="${assets}terms-${id}.html">${t('Save this report · HTML (RU)', 'Скачать этот отчёт · HTML')} <span aria-hidden="true">↓</span></a></div>`
    }))

  const filters = [
    ['all', t('Both lines', 'Две позиции'), t('Only the first line has a price. The full invoice still totals ₽131,786.', 'Цена есть только у первой строки. В исходном счёте по-прежнему 131 786 ₽.')],
    ['priced', t('Priced', 'Подобраны'), t('Six fittings at ₽980 each add up to ₽5,880.', 'Шесть тройников по 980 ₽ стоят 5 880 ₽.')],
    ['pending', t('Pending', 'Ждут подбора'), t('Four fittings have no confirmed price. Their CSV amount is blank.', 'Для четырёх тройников цена пока неизвестна. В CSV ячейка суммы останется пустой.')],
  ]
  const cabinet = site + '/buyer-cabinet/' + t('en/', '')
  const buyer = project(3, 'JavaScript · CSS · HTML',
    t('Which items are on the invoice?', 'Какие товары вошли в счёт?'),
    t('The sample order has ten lines. Search for “tee” in the full app, or filter the two matching fittings here. The CSV preserves unknown prices as blank fields.',
      'В учебной заявке десять позиций. Найдите «тройник» в кабинете или переключите фильтр для двух найденных товаров здесь. В CSV сохраняются пустые ячейки для неизвестных цен.'),
    link(cabinet, t('Open the order', 'Открыть заявку'), 'button') + code('buyer-cabinet'),
    `<a download href="${assets}${t('tees-en.csv', 'tees.csv')}">${t('Download both rows · CSV', 'Скачать обе строки · CSV')} ↓</a>`,
    choices('order', t('Filter the two matching items', 'Фильтр двух найденных товаров'), filters, id => {
      const rows = t(data.orderEn, data.order).filter(([, , sku]) => id === 'all' || (id === 'priced') === Boolean(sku))
      const total = rows.reduce((sum, item) => sum + (item[3] ?? 0), 0)
      return `<div class="small-head"><span>${t('Request #853933', '№ 853933')}</span><span>${t('“tee”', '«тройник»')}</span></div>
        <div class="items">${lines(rows.map(([name, qty, sku, amount]) =>
          `<div class="item"><div><b>${name}</b><small>${sku ?? t('Pending', 'Ждёт подбора')} · ${qty} ${t('pcs', 'шт.')}</small></div><b>${amount == null ? '—' : money(amount / 100)}</b></div>`))}</div>
        <div class="subtotal" data-summary><span>${t('Priced subtotal', 'По подобранным')}</span><strong>${total ? money(total / 100) : '—'}</strong></div>`
    }))

  const queueStates = [
    ['full', t('One seat', 'Одно место'), t('A has confirmed the only seat. B signed up before C, so B is first in line.', 'Участник A подтвердил единственное место. B записался раньше C и стоит первым в очереди.')],
    ['promoted', t('A cancels', 'A отменяет'), t('The cancellation and the new reservation commit together. B gets the seat and C moves up.', 'Отмена и передача места проходят в одной транзакции. Место достаётся B, а C становится первым в очереди.')],
    ['confirmed', t('B confirms', 'B подтверждает'), t('B can now download a calendar event. The file names the class and records 06:00–06:45 UTC, or 09:00–09:45 in Moscow.', 'После подтверждения B может скачать событие. В файле указаны название занятия и время с 06:00 до 06:45 UTC. В Москве это 09:00–09:45.')],
    ['return', t('A returns', 'A вернулся'), t('A signs up again and joins the back of the line. C keeps the first position.', 'A записался повторно и встал в конец очереди. Теперь C получит место первым.')],
  ]
  const booking = repo + '/training-booking-system'
  const training = project(4, 'Next.js · TypeScript · PostgreSQL',
    t('Who gets the last seat?', 'Кому достанется место?'),
    t('Three people sign up for a one-seat class. Follow a cancellation, a confirmation and a new booking using snapshots from three synthetic accounts.',
      'Три человека записываются на занятие с одним местом. Проследите за отменой, подтверждением и новой записью на примере трёх тестовых аккаунтов.'),
    link(booking + '/blob/main/' + t('README.en.md', 'README.md'), t('Try in two windows', 'Демо в двух окнах'), 'button') + code('training-booking-system'),
    link(clockUrl(lang), t('Can a booking expire while waiting for a row lock?', 'Срок записи истёк во время блокировки. Что покажет PostgreSQL?')) + '<br>' +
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
        </table>${id === 'confirmed' ? `<div class="calendar">${download('workout.ics', t('Sample · 30 Dec 2026 · .ics','Пример · 30.12.2026 · .ics'))}</div>` : ''}`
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

  const postModes = [
    ['photo', t('One photo', 'Одно фото'), t('The editor attaches this short caption in Telegram. An immediate VK post with media is disabled in this client.', 'В Telegram текст станет подписью к фото. В этом редакторе немедленная отправка в VK с вложением отключена.')],
    ['text', t('Text only', 'Без фото'), t('The VK version expands the link into a label and URL. The other two clients keep the HTML.', 'В версии для VK после подписи появляется полный адрес. В остальных версиях сохраняется HTML.')],
    ['limit', t('1,024 chars', '1024 знака'), t('At exactly 1,024 characters including markup, this Telegram client still uses a caption.', 'В этом клиенте Telegram подпись ещё помещается. В 1024 знака входит разметка.')],
    ['separate', t('1,025 chars', '1025 знаков'), t('One more character moves the text into its own Telegram message before the photo. The VK rule still depends on the attachment.', 'Один лишний знак переносит текст в отдельное сообщение перед фото в Telegram. Для VK по-прежнему важно наличие вложения.')],
  ]
  const posting = {
    text: t('Text', 'Текст'), caption: t('Photo caption', 'Подпись к фото'),
    separate: t('Text first', 'Сначала текст'), blocked: t('Blocked', 'Отключено'),
    with_media: t('Text + media', 'Текст и фото'),
  }
  const news = project(6, 'Python · FastAPI · SQLite',
    t('Can one character split a post?', 'Когда подпись станет сообщением?'),
    t('Change the attachment or the length of a workshop announcement. These are decisions made by the editor before any network request.',
      'Измените длину анонса мастерской или уберите фото. Посмотрите, как редактор подготовит текст для трёх площадок до отправки.'),
    link(site + '/university-news-crossposter/' + t('#en', ''), t('Preview your draft', 'Проверить свой текст'), 'button') + code('university-news-crossposter'),
    `<a download href="${assets}workshop.html">${t('Offline report (RU)', 'Скачать отчёт')} ↓</a> · ` +
      link(repo + '/university-news-crossposter/blob/main/' + t('README.en.md','README.md'), t('Try the offline CLI', 'Проверить через CLI')),
    choices('draft', t('Draft and attachment', 'Текст и вложение'), postModes, id => {
      const row = samples.drafts[id]
      const channels = [['Telegram', row.telegram], ['MAX', row.max], ['VK', row.vk]]
      return `<div data-summary>
        <div class="small-head"><span>HTML · ${number(row.characters)}</span><span>${t('Photos','Фото')} · ${row.attachments}</span></div>
        <table>
          <caption class="sr">${t('Immediate posting rules', 'Правила немедленной публикации')}</caption>
          <thead><tr><th>${t('Channel','Канал')}</th><th>${t('Characters','Знаков')}</th><th>${t('Editor decision','Решение')}</th></tr></thead>
          <tbody>${lines(channels.map(([name, mode]) =>
            `<tr><th scope="row">${name}</th><td>${number(name === 'VK' ? row.plain : row.characters)}</td><td data-delivery="${mode}">${posting[mode]}</td></tr>`))}</tbody>
        </table>
      </div>`
    }))

  const rosterModes = [
    ['all', t('Everyone', 'Вся группа'), t('Four of eight participants have a completed run to review. Two are working and two have yet to start.', 'Четверо из восьми завершили задание. Двое ещё работают и двое пока не приступили.')],
    ['waiting', t('Not started', 'Не начато'), t('Participants 03 and 06 have yet to start. Their scores are missing, so the interface leaves them ungraded.', 'Участники 03 и 06 пока не приступили. Баллов ещё нет, и интерфейс оставляет их без оценки.')],
    ['active', t('In progress', 'В процессе'), t('Two participants are still working. Their attempts are not available for instructor review yet.', 'Два участника проходят задание. Инструктор сможет перейти к разбору после завершения.')],
    ['complete', t('Completed', 'Завершено'), t('All four visible attempts have a review button. Changing filters keeps the difficulty summary for the whole group.', 'У каждой из четырёх попыток есть кнопка разбора. Сводка затруднений при смене фильтра сохраняется для всей группы.')],
  ]
  const group = project(7, 'React · TypeScript · FastAPI · PostgreSQL',
    t('Which attempts are ready for review?', 'Какие попытки уже можно разобрать?'),
    t('Filter a fictional training group by progress. Numbers 01–08 track the same people as you switch filters.',
      'Отберите участников по состоянию задания. Номера 01–08 помогут проследить за вымышленными участниками при смене фильтра.'),
    link(repo + '/vsm-training-platform/blob/main/docs/' + t('GROUP_REVIEW.md','TRAINING_GUIDE.md#учебная-группа'), t('Instructor guide', 'Пример для инструктора'), 'button') + code('vsm-training-platform'),
    link(repo + '/vsm-training-platform/blob/main/frontend/src/training/Roster.test.tsx', t('Search and filter tests', 'Тесты поиска и фильтров')),
    choices('roster', t('Filter by assignment status','Состояние задания'), rosterModes, id => {
      const row = samples.roster[id]
      return `<div data-summary>
        <div class="small-head"><span>${t('Visible', 'В списке')} · ${row.ids.length}/8</span><span>${t('Reviewable', 'Для разбора')} · ${row.review}</span></div>
        <ol class="people" aria-label="${t('Eight participants','Восемь участников')}">
          ${lines(samples.roster.all.ids.map(n => {
            const state = rosterModes.slice(1).find(([key]) => samples.roster[key].ids.includes(n))
            const shown = row.ids.includes(n)
            return `<li class="${shown ? 'selected ' + state[0] : 'excluded'}"><b>0${n}</b><span>${shown ? state[1] : t('Hidden','Скрыт')}</span></li>`
          }))}
        </ol>
      </div>`
    }))

  const cases = [run, sync, documents, buyer, training, campus, news, group]
  const next = projects[(index + 1) % projects.length]
  const language = only ? t('../ru/', '../../') + suffix : t('ru/', '../')
  const home = only ? '../' : '#top'
  const card = only ? image(only, lang) : 'preview.png'
  const alt = only ? description : projects.map(([,name]) => name).join(' · ')
  const heading = only ? selected[1] + ' · ' + selected[2] : title
  const cli = only === 'runbend' ? `
    <section class="terminal" id="cli" aria-labelledby="cli-heading">
      <div>
        <h2 id="cli-heading">${t('Try it offline', 'Проверить без сети')}</h2>
        <p>${t('Download', 'Скачайте')} <a href="${repo}/runbend/releases/download/v0.4.0/runbend.mjs" lang="en">runbend.mjs</a>${t(' and run any command below from that folder with Node.js 22.18 or later. Each demo includes its own Vite data.', ' и выполните любую команду в папке с файлом. Нужен Node.js 22.18 или новее. Данные Vite уже внутри.')}</p>
        <h3>${t('Two plans on one run', 'Два плана на одном запуске')}</h3>
        <div class="snippet">
          <code data-command><span>node runbend.mjs</span> <span>--demo</span> <span>--step</span> <span>"Test serve"</span> <span>--vs</span> <span>--target</span> 4m</code>
          <button type="button" data-copy-command hidden aria-label="${t('Copy the comparison command', 'Копировать команду сравнения')}">${t('Copy', 'Копировать')}</button>
        </div>
        <h3>${t('The same step on 11 runs', 'Один шаг в 11 запусках')}</h3>
        <div class="snippet">
          <code data-command><span>node runbend.mjs</span> <span>--series</span> <span>--demo</span> <span>--step</span> <span>"Test serve"</span></code>
          <button type="button" data-copy-command hidden aria-label="${t('Copy the series command', 'Копировать команду для серии')}">${t('Copy', 'Копировать')}</button>
        </div>
        <h3>${t('Less work, same finish', 'Когда ускорение задачи не меняет финиш')}</h3>
        <div class="snippet">
          <code data-command><span>node runbend.mjs</span> <span>--series</span> <span>--demo</span> <span>--job</span> <span>"Build&amp;Test:</span> <span>node-26,</span> <span>macos-latest"</span> <span>--explain</span></code>
          <button type="button" data-copy-command hidden aria-label="${t('Copy the runner minutes command', 'Копировать команду для расчёта минут')}">${t('Copy', 'Копировать')}</button>
        </div>
        <p class="copy-feedback" role="status"></p>
        <p>${t('In the first case, plan B would finish 85 seconds sooner than A. In the next 11 runs, halving the step would save 31–46 seconds on each run.', 'В первом примере план B выигрывает у плана A 85 секунд. В следующих 11 запусках ускорение шага вдвое дало бы от 31 до 46 секунд экономии каждый раз.')}</p>
        <p><a href="${assets}runbend-five.json" download>${t('Five Runbend builds · JSON', 'Пять сборок Runbend · JSON')}</a> ${t('Halving publication saves 4–5 seconds in all five. Halving macOS saves up to 12 seconds, but twice saves nothing.', 'Ускорение публикации вдвое даёт 4–5 секунд во всех пяти сборках. Ускорение macOS вдвое даёт до 12 секунд, дважды выигрыш нулевой.')} ${link(repo + '/chidori31/blob/main/EXAMPLES.md#five-runbend-builds', t('Check the numbers','Проверить расчёт'))}</p>
        <p>${link(site + '/runbend/series/' + t('', 'ru/') + '#work', t('Explore #34840','Разобрать № 34840'))} ${t('The third example shows how Windows keeps CI at 4:30 while runner minutes drop from 23 to 21.', 'В третьем примере Windows по-прежнему определяет финиш на 4:30, а сумма минут на раннерах сокращается с 23 до 21.')}</p>
      </div>
      <figure>
        <a href="${assets}runbend-cli.png"><img src="${assets}runbend-cli.png" width="1152" height="805" loading="lazy" alt="${t('Enlarge the CLI output. Plan A finishes in 5:25 and plan B in 4:00.', 'Увеличить вывод CLI. План A даёт 5:25, план B даёт 4:00.')}"></a>
        <figcaption>
          <a href="${assets}runbend-cli-series.png">${t('11-run output', 'Таблица 11 запусков')}</a>
          <a href="${assets}runbend-cli.gif">${t('First two commands · GIF, 18s', 'Первые две команды · GIF, 18 с')}</a>
          ${link(repo + '/runbend/blob/v0.4.0/docs/cli.md', t('CLI guide', 'Инструкция'))}
        </figcaption>
      </figure>
    </section>` : ''

  const story = guide ? `
    <section class="walkthrough" aria-labelledby="try">
      <h2 id="try">${t('Try it in two steps', 'Как проверить')}</h2>
      <ol>
        ${lines(guide.steps.map(([scene, label, explanation]) =>
          `<li><a class="guide-step" href="#${scene}">${label} <span aria-hidden="true">↑</span></a><p>${explanation}</p></li>`))}
      </ol>
      <p class="lesson">${guide.lesson}</p>
${only === 'buyer' ? link(cabinet + '#paid/pending', t('View the missing item', 'Открыть товар вне счёта')) + ' ' +
  link(site + '/buyer-cabinet/docs/' + t('quote-en.pdf', 'quote.pdf'), t('Open the full comparison sheet (PDF)', 'Лист сверки всей заявки (PDF)')) : ''}
${only === 'runbend' ? link(repo + '/runbend/pull/3', t('See how 12 seconds can beat 40 in a community example', 'Как 12 секунд могут дать больше, чем 40. Пример из PR')) : ''}
${only === 'syncguard' ? link(repo + '/SyncGuard/blob/main/' + t('README.en.md#try-the-rules-without-docker', 'README.md#сверка-без-docker'), t('Try seven checks in Python without Docker', 'Семь проверок на Python без Docker')) + ' ' +
  link(repo + '/SyncGuard/pull/2', t('See how the proposed JSON export handles an outage', 'Как в предложенном экспорте JSON отражается сбой 1С')) : ''}
${only === 'documents' ? link(di + t('README.en.md#compare-a-specific-pair', 'README.md#как-выбрать-документы-для-сравнения'), t('Compare the contract with a revised annex', 'Сравнить договор с новой редакцией приложения')) : ''}
    </section>${cli}
    <nav class="related" aria-label="${t('More projects','Другие проекты')}">
      <a href="../">← ${t('All projects', 'Все проекты')}</a>
      <a href="../${next[0]}/">${next[1]} →</a>
    </nav>` : ''

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${heading} · chidori31</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="en" href="${base}${suffix}">
  <link rel="alternate" hreflang="ru" href="${base}ru/${suffix}">
  <link rel="alternate" hreflang="x-default" href="${base}${suffix}">
  <meta property="og:type" content="${only ? 'article' : 'website'}">
  <meta property="og:site_name" content="chidori31">
  <meta property="og:locale" content="${t('en_US', 'ru_RU')}">
  <meta property="og:locale:alternate" content="${t('ru_RU', 'en_US')}">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${heading} · chidori31">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${base}assets/${card}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${alt}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#f7f8fb">
  <link rel="icon" href="${assets}icon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${assets}style.css">
  <script defer src="${assets}app.js"></script>
</head>
<body id="top"${only ? ' class="single"' : ''}>
  <a class="skip" href="#${only || 'runbend'}">${only ? t('Skip to example', 'К примеру') : t('Skip to projects', 'К проектам')}</a>
  <header class="wrap">
    <a class="brand" href="${home}">${mark}chidori31</a>
    <a id="language" lang="${t('ru', 'en')}" hreflang="${t('ru', 'en')}" href="${language}">${t('По-русски', 'English')}</a>
    ${link(repo, 'GitHub', 'github')}
  </header>
  <main class="wrap">
    ${only ? cases[index] + story : `<div class="intro">
      <h1>${t('Developer tools<br>for <em>CI and data.</em>', 'Инструменты<br>для <em>CI и данных.</em>')}</h1>
      <div class="index">
        <p>${t('Eight projects, 30 examples. Change a scenario, inspect the result and follow the link to the code.', 'Восемь проектов и 30 примеров. Выберите сценарий, проверьте результат и откройте код.')}</p>
        <nav aria-label="${t('Projects', 'Проекты')}">${lines(projects.map(([id, name], i) =>
          `<a href="#${id}"><span>0${i + 1}</span>${name}</a>`))}</nav>
      </div>
    </div>
    ${lines(cases)}`}
  </main>
  <footer class="wrap">
    <a class="brand" href="${home}">${mark}chidori31</a>
    ${link(repo + '/chidori31/blob/main/EXAMPLES.md', t('Data and methods', 'Данные и методика'))}
    <a href="${assets}FONT-LICENSE.txt">Golos Text · OFL</a>
    <a href="#top">${t('Back to top', 'Наверх')} ↑</a>
  </footer>
</body>
</html>
`
}
