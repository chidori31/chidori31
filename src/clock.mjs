import { readFileSync } from 'node:fs'
import { practice } from './clock-practice.mjs'

const site = 'https://chidori31.github.io/chidori31/'
const repo = 'https://github.com/chidori31/training-booking-system'
const revision = '185450124de8096f63a4b4176721505fd08c8fb4'
const pg = 'https://www.postgresql.org/docs/16/'
export const clockUrl = lang => site + (lang === 'ru' ? 'ru/' : '') + 'training/clock/'

// Reject malformed or incomplete recordings before making them public.
// Compare integer microseconds even when two events are just one tick apart.
export function readTrials(csv) {
  const [header, ...lines] = csv.trim().split(/\r?\n/)
  if (header !== 'pair,trial,wait_from_ms,start_ms,check_ms,now,clock_timestamp' || lines.length !== 40)
    throw new Error('Expected 20 paired runs')
  return lines.map((row, i) => {
    const [pair, trial, ...cells] = row.split(',')
    const future = i % 2 === 0
    const values = cells.slice(0, 3)
    if (Number(pair) !== 1 + Math.floor(i / 2) || trial !== (future ? 'future' : 'crossed')
      || cells.length !== 5 || values.some(s => !/^\d{1,5}\.\d{3}$/.test(s)))
      throw new Error('Invalid trace in run ' + pair)
    const [wait, start, check] = values.map(s => Number(s.replace('.', '')))
    if (wait <= 0 || wait >= start || wait >= check || future !== (start > check)
      || cells[3] !== 'open' || cells[4] !== (future ? 'open' : 'closed'))
      throw new Error('Inconsistent ordering in run ' + pair)
    return [wait, start, check]
  })
}

const traces = readTrials(readFileSync(new URL('../docs/assets/booking-clock.csv', import.meta.url), 'utf8'))

export function bookingClock(lang) {
  const ru = lang === 'ru'
  const t = (en, russian) => ru ? russian : en
  const prefix = ru ? '../../../assets/' : '../../assets/'
  const other = t('ru', 'en')
  const ms = t('ms', 'мс')
  const label = n => (n / 1000).toFixed(3).replace('.', t('.', ','))
  const title = t('Can I still book this class?', 'Можно ли ещё записаться?')
  const description = t(
    'A PostgreSQL request waits for a row lock. Explore two clocks and 20 recorded pairs of transactions, then move the booking deadline yourself.',
    'Как влияет ожидание блокировки на запись в PostgreSQL? Сравните показания двух часов на 20 парах измерений и измените время начала занятия.')
  const [wait, start, check] = traces[1]
  const lane = (id, name, value) => `<div class="lane" id="${id}">
        <span>${name}</span>
        <div class="rail" aria-hidden="true"><i style="width:${(100 * value / check).toFixed(4)}%"></i></div>
        <b>${label(value)} ${ms}</b>
      </div>`
  const decision = (id, fn, reading, verdict) => `<div class="decision ${id}${id === 'wall' ? ' closed' : ''}" id="${id}">
        <code>${fn}()</code><strong>${verdict}</strong>
        <span>${label(start)} &gt; ${label(reading)} → ${id === 'tx' ? t('yes','да') : t('no','нет')}</span>
      </div>`
  const shortcut = (id, text) => `<button type="button" data-cut="${id}">${text}</button>`
  const mode = (id, name, pressed) => `<button type="button" data-mode="${id}" aria-pressed="${pressed}">${name}</button>`
  const image = site + 'assets/clock-' + lang + '.png'
  const demo = repo + '/tree/' + revision + '/examples/booking-clock'
  const blob = repo + '/blob/' + revision + '/'
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · PostgreSQL · Training Booking</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${clockUrl(lang)}">
  <link rel="alternate" hreflang="en" href="${clockUrl('en')}">
  <link rel="alternate" hreflang="ru" href="${clockUrl('ru')}">
  <link rel="alternate" hreflang="x-default" href="${clockUrl('en')}">
  <meta property="og:url" content="${clockUrl(lang)}">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="${t('en_US', 'ru_RU')}">
  <meta property="og:site_name" content="chidori31">
  <meta property="og:title" content="${title} · PostgreSQL">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:alt" content="${t('Two PostgreSQL clocks disagree after a lock wait.', 'После ожидания блокировки две проверки в PostgreSQL дают разные ответы.')}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${prefix}icon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${prefix}clock.css">
  <script type="application/json" id="traces">${JSON.stringify(traces)}</script>
  <script defer src="${prefix}clock.js"></script>
</head>
<body>
  <header>
    <a class="brand" href="../../"><span aria-hidden="true"><i></i><i></i><i></i></span>chidori31</a>
    <a id="language" lang="${other}" href="${t('../../ru/training/clock/', '../../../training/clock/')}">${t('Русский', 'English')}</a>
    <a href="${repo}">GitHub <span aria-hidden="true">↗</span></a>
  </header>
  <main>
    <div id="experiment">
      <div class="intro">
        <p class="kicker">POSTGRESQL 16.16 <b>/</b> TRAINING BOOKING</p>
        <h1>${title}</h1>
        <p>${t('The request began on time. Another transaction held the row. Which clock should decide?', 'Запрос пришёл вовремя, но строку заняла другая транзакция. По каким часам решать, открыта ли запись?')} <a href="#statements">${t('Try four predictions', 'Проверьте себя')} ↓</a></p>
      </div>
      <div id="controls" hidden>
        <div class="options" role="group" aria-label="${t('Class start', 'Начало занятия')}">
          ${mode('crossed',t('During the wait','Во время ожидания'),true)}
          ${mode('future',t('Still ahead','Позже'),false)}
          ${mode('try',t('Move the start','Сдвинуть старт'),false)}
        </div>
        <div class="runs">
          <button type="button" id="prev" aria-label="${t('Previous run', 'Предыдущий прогон')}">←</button>
          <select id="run" aria-label="${t('Recorded run', 'Записанный прогон')}">
            ${Array.from({ length: 20 }, (_, i) => `<option value="${i + 1}">${t('Run','Прогон')} ${String(i + 1).padStart(2,'0')} / 20</option>`).join('')}
          </select>
          <button type="button" id="next" aria-label="${t('Next run', 'Следующий прогон')}">→</button>
        </div>
      </div>
      <div id="adjust" hidden>
        <label for="cut">${t('Class start','Начало занятия')} <b id="cutLabel"></b></label>
        <input type="range" id="cut" min="0" step="1" aria-describedby="sandbox">
        <p id="quick" aria-hidden="true"><span><code>now()</code> <b></b></span><span><code>clock_timestamp()</code> <b></b></span></p>
        <div class="presets">
          ${shortcut('before',t('Just before','До проверки'))}
          ${shortcut('equal',t('At the check','В момент проверки'))}
          ${shortcut('after',t('Just after','После проверки'))}
        </div>
        <p id="sandbox">${t('Only the start moves. Both clocks use the first scenario. Arrow keys move the start by one microsecond.', 'Меняется только начало занятия. Обе отметки времени из первого сценария. Шаг стрелки на клавиатуре равен 1 мкс.')}</p>
      </div>
      <section class="plot" aria-labelledby="origin">
        <div class="plot-title">
          <h2 id="origin">${t('Time since BEGIN','Время от BEGIN')}</h2>
          <span id="kind">${t('Recorded','Измерение')}</span>
        </div>
        <div class="tracks">
          ${lane('begin',t('Transaction begins','Начало транзакции'),0)}
          ${lane('wait',t('Lock wait begins','Запрос ждёт строку'),wait)}
          ${lane('start',t('Class starts','Начало занятия'),start)}
          ${lane('check',t('Time checked','Проверка времени'),check)}
        </div>
        <p id="beyond" hidden>${t('The arrow marks a start beyond the time scale.','Стрелка показывает, что занятие начнётся за пределами шкалы.')}</p>
        <p class="rule">${t('Booking is open when the start is later than the clock reading.', 'Запись открыта, пока время начала больше показания часов.')}</p>
        <div class="answers">
          ${decision('tx','now',0,t('Open','Открыто'))}
          ${decision('wall','clock_timestamp',check,t('Closed','Закрыто'))}
        </div>
      </section>
      <div class="summary">
        <p id="reason" role="status">${t('The class started while the request waited. The post-lock check closes booking.', 'Занятие началось во время ожидания. После получения блокировки запись уже закрыта.')}</p>
        <button id="copy" type="button" hidden>${t('Copy link','Скопировать ссылку')}</button>
      </div>
      <input id="fallback" readonly hidden aria-label="${t('Link to this comparison', 'Ссылка на это сравнение')}">
      <noscript><p>${t('Showing the first recorded run. Enable JavaScript to switch runs or download all 20 pairs below.', 'Показан первый прогон. Для выбора прогона включите JavaScript. Все 20 пар можно скачать ниже.')}</p></noscript>
    </div>
    <div class="method">
      <section>
        <h2>${t('What the two clocks read', 'Что показывают эти часы')}</h2>
        <p>${t('<code>now()</code> returns the transaction start time. It stays at zero in this chart. The app reads <code>clock_timestamp()</code> in a separate statement after acquiring the row lock.', '<code>now()</code> возвращает время начала транзакции. На этой шкале это всегда ноль. После получения блокировки приложение отдельным запросом читает <code>clock_timestamp()</code>.')}</p>
        <p>${t('The rule applies at the check. The transaction can commit later.', 'Решение принимается в момент проверки. Сама транзакция может завершиться позже.')}</p>
        <a href="${blob}src/lib/booking.ts#L49-L65">${t('Booking code','Код записи')}</a> · <a href="${pg}functions-datetime.html#FUNCTIONS-DATETIME-CURRENT">${t('PostgreSQL clocks','Функции PostgreSQL')}</a>
      </section>
      <section>
        <h2>${t('20 pairs of real transactions','20 пар реальных транзакций')}</h2>
        <p>${t('Each pair uses synthetic classes. One starts in the future. For the other, the lock holder waits for PostgreSQL to confirm the blocked request before setting the start time and committing.', 'В каждой паре два вымышленных занятия. Первое оставили в будущем. Для второго владелец строки дождался подтверждения блокировки, выставил время начала и завершил транзакцию.')}</p>
        <p>${t('Both checks allowed all 20 future classes. Only the post-lock clock closed all 20 bookings when the deadline passed during the wait.', 'Обе проверки разрешили запись на все 20 будущих занятий. Для всех 20 занятий, начавшихся за время ожидания, отказ дала только проверка после блокировки.')}</p>
        <a download href="${prefix}booking-clock.csv">${t('Download CSV','Скачать CSV')}</a> · <a href="${pg}view-pg-locks.html">pg_locks</a>
      </section>
    </div>
${practice(t, prefix, blob)}
    <section class="try">
      <h2>${t('Run the SQL example','Повторить на PostgreSQL')}</h2>
      <p>${t('Open the repository root with Docker Compose and Linux containers. The two sessions share a temporary in-memory database. Each run produces fresh timings.', 'Выполните из корня репозитория в Docker Compose с Linux-контейнерами. Две сессии работают с временной базой в памяти. При новом запуске числа изменятся.')}</p>
      <pre><code>cd examples/booking-clock
docker compose run --rm clock</code></pre>
      <div class="links"><a href="${demo}">${t('SQL on GitHub','SQL на GitHub')} ↗</a><a href="${blob}tests/booking.test.mjs#L190-L243">${t('Application tests','Тесты приложения')} ↗</a></div>
    </section>
  </main>
  <footer>
    <a href="../">← ${t('Training waitlist','Очередь на занятие')}</a>
    <a href="../../">${t('All projects', 'Все проекты')} →</a>
  </footer>
</body>
</html>
`
}
