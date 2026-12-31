'use strict'

;(() => {
  const get = id => document.getElementById(id)
  const ru = document.documentElement.lang === 'ru'
  const t = (en, russian) => ru ? russian : en
  const ms = t(' ms', ' мс')
  const format = ticks => (ticks / 1000).toFixed(3).replace('.', t('.', ','))
  const traces = JSON.parse(get('traces').textContent)
  const buttons = [...document.querySelectorAll('[data-mode]')]
  const presets = [...document.querySelectorAll('[data-cut]')]
  const canonical = document.querySelector('[rel=canonical]').href
  const select = get('run')
  const range = get('cut')
  const quick = get('quick').querySelectorAll('b')
  let run, mode, start, check, share
  let resetStatus, pendingUrl
  let nextUrlAt = 0

  function position(id, value) {
    const row = get(id)
    row.querySelector('b').textContent = format(value) + ms
    row.querySelector('i').style.width = Math.min(100, 100 * value / check) + '%'
    row.classList.toggle('later', value > check)
  }

  function showResult(id, reading) {
    const box = get(id)
    const open = start > reading
    box.classList.toggle('closed', !open)
    const verdict = open ? t('Open','Открыто') : t('Closed','Закрыто')
    box.querySelector('strong').textContent = verdict
    quick[id === 'tx' ? 0 : 1].textContent = verdict
    const answer = open ? t('yes','да') : t('no','нет')
    box.querySelector('span').textContent = format(start) + ' > ' + format(reading) + ' → ' + answer
  }

  // WebKit can reject frequent history writes. Update the copy and language
  // links on every tick, but coalesce changes to the address bar during a drag.
  function syncUrl(hash) {
    if (hash === location.hash) return
    const delay = nextUrlAt - performance.now()
    if (delay > 0) {
      pendingUrl = setTimeout(() => syncUrl(hash), Math.ceil(delay))
      return
    }
    nextUrlAt = performance.now() + 400
    try {
      history.replaceState(null, '', hash)
    } catch {
      // The canonical share link still works in restricted browsing contexts.
    }
  }

  function paint(push = true) {
    const testing = mode === 'try'
    const future = mode === 'future'
    const [wait, measured, at] = traces[2 * (run - 1) + (future ? 0 : 1)]
    check = at
    if (!testing) start = measured
    else if (!Number.isInteger(start) || start < 0 || start > check + 1000) start = check
    select.value = String(run)
    for (const b of buttons) b.setAttribute('aria-pressed', String(mode === b.dataset.mode))
    get('adjust').hidden = !testing
    if (testing) {
      range.max = String(check + 1000)
      range.value = String(start)
      get('cutLabel').textContent = format(start) + ms
    }
    get('kind').textContent = testing ? t('What if','Модель') : t('Recorded','Измерение')
    position('wait', wait)
    position('start', start)
    position('check', check)
    get('beyond').hidden = start <= check
    showResult('tx', 0)
    showResult('wall', check)
    if (testing) range.setAttribute('aria-valuetext', format(start) + ms + ', now() ' + quick[0].textContent + ', clock_timestamp() ' + quick[1].textContent)
    const explanation = start === 0
      ? t('The class started at BEGIN. A strict cutoff closes booking for both clocks.',
          'Начало занятия совпало с началом транзакции. Обе проверки закрывают запись.')
      : start > check
        ? t('The class is still ahead when the row becomes available. Both clocks allow booking.',
            'После получения строки занятие ещё впереди. Обе проверки разрешают запись.')
        : start === check
          ? t('Equal is too late. The class must start strictly after the check.',
              'Время совпало. Для записи занятие должно начаться строго позже проверки.')
          : testing
            ? t('The deadline falls between BEGIN and the check. Only the post-lock clock closes booking.',
                'Срок истекает между началом транзакции и проверкой. Только проверка после блокировки закрывает запись.')
            : t('The class started while the request waited. The post-lock check closes booking.',
                'Занятие началось во время ожидания. После получения блокировки запись уже закрыта.')
    get('reason').textContent = explanation
    const hash = '#' + mode + '-' + run + (testing ? '-' + start : '')
    clearTimeout(pendingUrl)
    if (push) syncUrl(hash)
    get('language').hash = hash
    share = canonical + hash
    get('fallback').hidden = true
    clearTimeout(resetStatus)
    get('copy').textContent = t('Copy link', 'Скопировать ссылку')
  }

  function restore() {
    if (location.hash === '#statements' && run) {
      clearTimeout(pendingUrl)
      get('language').hash = 'statements'
      return
    }
    const parts = /^#(future|crossed|try)-([1-9]|1\d|20)(?:-(\d{1,6}))?$/.exec(location.hash)
    run = parts ? Number(parts[2]) : 1
    mode = parts ? parts[1] : 'crossed'
    start = Number(parts?.[3])
    paint(false)
    if (location.hash === '#statements') get('language').hash = 'statements'
  }

  function choose(n) {
    run = n
    start = undefined
    paint()
  }

  for (const b of buttons) b.addEventListener('click', () => {
    if (mode === b.dataset.mode) return
    mode = b.dataset.mode
    choose(run)
  })
  get('prev').addEventListener('click', () => choose(run === 1 ? 20 : run - 1))
  get('next').addEventListener('click', () => choose(run === 20 ? 1 : run + 1))
  select.addEventListener('change', () => choose(Number(select.value)))
  range.addEventListener('input', () => {
    start = range.valueAsNumber
    paint()
  })
  for (const b of presets) b.addEventListener('click', () => {
    start = check + ({ before: -1, equal: 0, after: 1 })[b.dataset.cut]
    paint()
  })
  get('copy').addEventListener('click', async () => {
    const url = share
    try {
      await navigator.clipboard.writeText(url)
      if (share !== url) return
      get('copy').textContent = t('Copied', 'Скопировано')
      clearTimeout(resetStatus)
      resetStatus = setTimeout(() => {
        get('copy').textContent = t('Copy link', 'Скопировать ссылку')
      }, 2000)
    } catch {
      if (share !== url) return
      const input = get('fallback')
      input.value = url
      input.hidden = false
      input.focus()
      input.select()
    }
  })
  // This exercise uses a new recording, independent of the two-clock chart.
  const recordings = JSON.parse(get('commands').textContent)
  const recording = get('recording')
  const when = get('when')
  const questions = [...get('predict').querySelectorAll('fieldset')]
  const stamps = get('command-events').querySelectorAll('li b')
  const reasons = [
    t('now() keeps the time of BEGIN.', 'now() сохраняет время BEGIN.'),
    t('The server received the SELECT before waiting.', 'Сервер получил SELECT до ожидания.'),
    t('The next command arrived after the SELECT returned.', 'Новая команда пришла после ответа на SELECT.'),
    t('The database read the time while running the second command.', 'Часы показывают момент вычисления выражения во второй команде.'),
  ]
  let times, deadline
  function score() {
    const n = questions.filter(q => q.hasAttribute('data-right')).length
    const right = questions.filter(q => q.dataset.right === 'yes').length
    get('score').textContent = t('Answered ', 'Ответов ') + n + '/4 · ' + t('Correct ', 'Верно ') + right
  }
  function round() {
    const scenario = when.value
    const offset = scenario === 'future' ? 0 : 1
    const [first, wait, actual, next, end] = recordings[(Number(recording.value) - 1) * 2 + offset]
    times = [0, first, next, end]
    deadline = scenario === 'first' ? first : scenario === 'check' ? end : actual
    get('origin-label').textContent = ['check','first'].includes(scenario)
      ? t('What if', 'Модель') : t('Recorded', 'Измерение')
    get('deadline').textContent = format(deadline) + ms
    for (const [i, value] of [0, first, wait, next, end].entries()) stamps[i].textContent = format(value) + ms
    for (const q of questions) {
      for (const input of q.querySelectorAll('input')) input.checked = false
      q.querySelector('.feedback').textContent = ''
      delete q.dataset.right
    }
    score()
  }
  for (const [i, q] of questions.entries()) {
    q.addEventListener('change', e => {
      const expected = deadline > times[i]
      const right = (e.target.value === 'yes') === expected
      const result = expected ? t('Booking is open','Запись открыта') : t('Booking is closed','Запись закрыта')
      q.dataset.right = right ? 'yes' : 'no'
      const sign = deadline === times[i] ? ' = ' : expected ? ' > ' : ' < '
      q.querySelector('.feedback').textContent =
        (right ? t('Correct. ', 'Верно. ') : t('Check the time. ', 'Сверьте время. ')) + result + ' · ' +
        format(deadline) + sign + format(times[i]) + ms + '. ' +
        (deadline === times[i] ? t('Equality closes booking. ', 'При равенстве запись закрыта. ') : '') + reasons[i]
      score()
    })
  }
  recording.addEventListener('change', round)
  when.addEventListener('change', round)
  get('restart').addEventListener('click', () => {
    round()
    questions[0].querySelector('input').focus()
  })
  get('practice-controls').hidden = get('predict').hidden = false
  round()

  window.addEventListener('hashchange', restore)
  restore()
  get('controls').hidden = get('copy').hidden = false
})()
