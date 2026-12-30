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
    const parts = /^#(future|crossed|try)-([1-9]|1\d|20)(?:-(\d{1,6}))?$/.exec(location.hash)
    run = parts ? Number(parts[2]) : 1
    mode = parts ? parts[1] : 'crossed'
    start = Number(parts?.[3])
    paint(false)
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
  window.addEventListener('hashchange', restore)
  restore()
  get('controls').hidden = get('copy').hidden = false
})()
