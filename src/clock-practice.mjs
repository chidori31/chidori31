import { readFileSync } from 'node:fs'

const header = 'run,case,transaction_us,lock_command_us,wait_us,start_us,next_command_us,check_us,transaction_open,lock_command_open,next_command_open,at_check_open'

// Each trial records two separate command receipts. Times are integer microseconds.
export function readStatements(csv) {
  const [first, ...lines] = csv.trim().split(/\r?\n/)
  if (first !== header || lines.length !== 40) throw new Error('Expected 20 statement pairs')
  return lines.map((line, i) => {
    const [n, trial, ...cells] = line.split(',')
    const future = i % 2 === 0
    if (n !== String(1 + Math.floor(i / 2)) || trial !== (future ? 'future' : 'crossed')
      || cells.length !== 10 || cells.some(s => !/^(?:0|[1-9]\d{0,7})$/.test(s)))
      throw new Error('Malformed statement recording')
    const [tx, first, wait, start, next, check, ...results] = cells.map(Number)
    if (tx !== 0 || !(tx < first && first < wait && wait < next && next < check)
      || (future ? start <= check : !(wait < start && start < next))
      || [tx, first, next, check].some((time, j) => results[j] !== Number(start > time)))
      throw new Error('Inconsistent time or decision')
    return [first, wait, start, next, check]
  })
}

const pairs = readStatements(readFileSync(new URL('../docs/assets/booking-statements.csv', import.meta.url), 'utf8'))

export function practice(t, prefix, source) {
  const format = n => (n / 1000).toFixed(3).replace('.', t('.', ',')) + t(' ms', ' мс')
  const [first, wait, start, next, check] = pairs[1]
  const labels = [
    [t('Second command', 'Вторая команда'), 'now()'],
    [t('Locking SELECT', 'SELECT с блокировкой'), 'statement_timestamp()'],
    [t('Second command', 'Вторая команда'), 'statement_timestamp()'],
    [t('Second command', 'Вторая команда'), 'clock_timestamp()']
  ]
  const choices = labels.map(([where, clock], i) => `
        <fieldset>
          <legend><span>${where}</span> <code>${clock}</code></legend>
          <div class="answers">
            <label><input type="radio" name="answer-${i}" value="yes"> ${t('Open','Открыта')}</label>
            <label><input type="radio" name="answer-${i}" value="no"> ${t('Closed','Закрыта')}</label>
          </div>
          <p class="feedback" aria-live="polite"></p>
        </fieldset>`).join('')
  const modes = [
    ['crossed', t('During the wait', 'Во время ожидания')],
    ['future', t('Still ahead', 'В будущем')],
    ['first', t('What if · At the SELECT', 'Модель · В начале SELECT')],
    ['check', t('What if · At the check', 'Модель · В момент проверки')]
  ]
  return `
    <section id="statements" aria-labelledby="practice-title">
      <p class="kicker">${t('Practice','Практика')} <b>/</b> PostgreSQL 16.16</p>
      <h2 id="practice-title">${t('When does PostgreSQL set the statement timestamp?', 'Когда PostgreSQL ставит отметку времени запроса?')}</h2>
      <p>${t('Try a new set of 20 recorded pairs. The client sends a SELECT … FOR UPDATE. It sends the next command only after receiving the locked row. Predict each decision. Booking is open if the class starts strictly later than the clock reading.', 'Перед вами ещё 20 пар замеров. Клиент отправляет SELECT … FOR UPDATE и только после получения строки отправляет следующую команду. Предскажите результат каждой проверки. Запись открыта, если занятие начинается строго позже показания часов.')}</p>
      <script type="application/json" id="commands">${JSON.stringify(pairs)}</script>
      <div id="practice-controls" hidden>
        <label>${t('Class starts','Начало занятия')}
          <select id="when">${modes.map(([k,label]) => `<option value="${k}">${label}</option>`).join('')}</select>
        </label>
        <label>${t('Recording','Пара замеров')}
          <select id="recording">${Array.from({ length: 20 }, (_, i) => `<option value="${i+1}">${String(i+1).padStart(2,'0')} / 20</option>`).join('')}</select>
        </label>
      </div>
      <div id="command-events">
        <p><span id="origin-label">${t('Recorded','Измерение')}</span> <strong>${t('Class starts','Начало занятия')} <b id="deadline">${format(start)}</b></strong></p>
        <ol>
          <li>BEGIN <b>${format(0)}</b></li>
          <li>${t('SELECT received','Получен SELECT')} <b>${format(first)}</b></li>
          <li>${t('Wait begins','Начало ожидания')} <b>${format(wait)}</b></li>
          <li>${t('Next command','Вторая команда')} <b>${format(next)}</b></li>
          <li>${t('Clock read','Проверка времени')} <b>${format(check)}</b></li>
        </ol>
      </div>
      <div id="predict" hidden>
        <div class="questions">${choices}
        </div>
        <div class="scoreline"><p id="score" role="status"></p><button id="restart" type="button">${t('Try again','Сбросить ответы')}</button></div>
      </div>
      <noscript><p>${t('The first two readings allow booking. The last two close it. Enable JavaScript to try other cases.', 'Первые две проверки открывают запись, последние две её закрывают. Для других примеров включите JavaScript.')}</p></noscript>
      <details>
        <summary>${t('Why the same function can give two answers','Почему одна функция даёт разные ответы')}</summary>
        <p>${t('The server records when it receives each command. A lock wait delays the result, but the SELECT keeps its original statement timestamp. The next command gets its own. Sending several statements in one client message would change the experiment.', 'Сервер отмечает время получения каждой команды. Ожидание задерживает ответ, но у SELECT сохраняется исходное время поступления. Следующая команда получает свою отметку. Если отправить несколько выражений в одном сообщении, условия опыта изменятся.')}</p>
        <p>${t('This exercise uses 20 new pairs of recordings, separate from the chart above. Both what-if cases change just the deadline in the waiting trial. Times in the CSV are microseconds since BEGIN. The last four columns use 1 for open and 0 for closed.', 'Для упражнения записаны ещё 20 пар отдельно от графика выше. В двух моделях меняется только срок в опыте с началом занятия во время ожидания. В CSV время указано в микросекундах от BEGIN. В последних четырёх столбцах 1 означает открытую запись, 0 — закрытую.')}</p>
      </details>
      <div class="links"><a download href="${prefix}booking-statements.csv">${t('Download 40 new trials','Скачать 40 новых замеров')} · CSV</a><a href="${source}examples/booking-clock/request.sql">${t('Both SQL commands','Обе команды SQL')} ↗</a></div>
    </section>`
}
