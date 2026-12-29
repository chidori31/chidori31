// No rule engine here. Look up records produced by SyncGuard in Python.
const data = JSON.parse(document.getElementById('observations').textContent)
const get = id => document.getElementById(id)
const ru = document.documentElement.lang === 'ru'
const t = (en, russian) => ru ? russian : en
const lang = get('language')
const slug = get('scenario')
const limit = get('limit')
const rows = [...document.querySelectorAll('.deals tbody tr')]
const region = document.querySelector('.explorer')
const canonical = document.querySelector('link[rel=canonical]').href
const manual = get('manual')
const feedback = get('feedback')
const number = new Intl.NumberFormat(ru ? 'ru-RU' : 'en-US', { maximumFractionDigits: 2 })
const amount = value => t('₽' + number.format(value), number.format(value) + ' ₽')
const clock = minute => '09:' + String(minute).padStart(2, '0')
const duration = n => n + t(' min', ' мин')
const names = {
  synchronization_delay: t('Late', 'Опоздание'),
  pending: t('Pending', 'В ожидании'),
  wrong_amount: t('Amount differs', 'Разная сумма'),
  missing_target: t('Missing', 'Нет заказа'),
  duplicate_target: t('Duplicate', 'Дубль'),
  healthy_match: t('On time', 'В срок'),
}
let selected = 0
let copyId = 0

function explain(row, deal) {
  switch (row.outcome) {
    case 'synchronization_delay':
      return t('The amount matches. The order was ', 'Суммы совпали. Заказ опоздал на ') +
        duration(deal.orders[0].created - row.deadline) + t(' late.', '.')
    case 'pending':
      return t('The order can still arrive. Time remaining is ', 'Заказ ещё может появиться. До срока осталось ') +
        duration(row.deadline - data.checked) + '.'
    case 'missing_target':
      return t('No order when the time ran out. The full deal amount is at risk.',
        'К моменту проверки срок истёк, а заказа нет. В расчёт входит вся сумма сделки.')
    case 'duplicate_target':
      return t('Both orders refer to the same deal. The rule counts the deal amount once.',
        'Оба заказа ссылаются на одну сделку. В расчёт входит сумма сделки один раз.')
    case 'wrong_amount':
      return t('The rule checks the amount before the timing. Only the difference counts.',
        'Правило проверяет сумму до проверки срока. В расчёт входит только разница.')
    case 'healthy_match':
      return deal.orders[0].created === row.deadline
        ? t('The amounts match. The order arrived exactly at the deadline, so it counts as on time.',
          'Суммы совпали. Заказ появился ровно в срок, поэтому нарушения нет.')
        : t('One matching order arrived before the deadline.', 'Нашёлся один заказ с верной суммой до истечения срока.')
  }
}

function detail(check, deal) {
  const row = check.rows[selected]
  const orders = deal.orders
  get('focus-deal').textContent = t('Deal ', 'Сделка ') + deal.id
  get('outcome').textContent = row.outcome
  get('deal-amount').textContent = amount(deal.amount)
  // In the duplicate fixture the two orders have identical amounts and timestamps.
  const multiple = orders.length > 1 ? orders.length + ' × ' : ''
  get('order-amount').textContent = orders.length
    ? multiple + amount(orders[0].amount)
    : t('No order', 'Заказа нет')
  get('start').textContent = t('Won at ', 'Сделка закрыта в ') + clock(deal.won) + ' UTC'
  const span = Math.max(row.deadline, data.checked) - deal.won
  function track(id, minute) {
    const line = get(id)
    line.hidden = minute === undefined
    if (line.hidden) return
    line.querySelector('i').style.width = (minute - deal.won) * 100 / span + '%'
    line.querySelector('b').textContent = clock(minute)
  }
  track('deadline', row.deadline)
  track('arrival', orders[0]?.created)
  track('inspection', data.checked)
  get('detail').dataset.outcome = row.outcome
  get('reason').textContent = explain(row, deal)
}

function summary(check, deals) {
  get('total').textContent = amount(check.total)
  get('count').textContent = check.violations
  get('waiting').textContent = check.rows.filter(row => row.outcome === 'pending').length
  rows.forEach((tr, index) => {
    const button = tr.querySelector('button')
    const result = check.rows[index]
    const current = index === selected
    button.textContent = '#' + deals[index].id
    button.setAttribute('aria-pressed', String(current))
    tr.classList.toggle('selected', current)
    tr.dataset.outcome = result.outcome
    tr.querySelector('span').textContent = names[result.outcome]
    tr.lastElementChild.textContent = amount(result.risk)
  })
  detail(check, deals[selected])
}

function render(updateAddress = true) {
  const sample = data.scenarios[slug.value]
  const minutes = limit.valueAsNumber
  const check = sample.checks.find(c => c.limit === minutes)
  get('board').hidden = !sample.available
  get('unavailable').hidden = sample.available
  get('minutes').textContent = sample.available ? duration(minutes) : '—'
  limit.setAttribute('aria-valuetext', duration(minutes))
  limit.disabled = !sample.available
  get('minus').disabled = limit.disabled || minutes === Number(limit.min)
  get('plus').disabled = limit.disabled || minutes === Number(limit.max)
  const fragment = sample.available ? [slug.value, minutes, sample.deals[selected].id].join('-') : 'outage'
  if (check) summary(check, sample.deals)
  get('notice').textContent = check
    ? [duration(minutes), get('focus-deal').textContent, get('reason').textContent.replace(/\.$/, ''),
      t('Total at risk ', 'Всего под риском ') + amount(check.total)].join('. ')
    : get('unavailable').innerText
  lang.hash = fragment
  copyId++
  manual.hidden = true
  manual.value = canonical + '#' + fragment
  feedback.textContent = ''
  if (updateAddress && location.hash !== '#' + fragment) {
    try {
      history.replaceState(null, '', '#' + fragment)
    } catch (error) {
      // Rate limits and local files must not break the controls or the share link.
      if (error.name !== 'SecurityError') throw error
    }
  }
}

function restore() {
  const match = /^#([a-z_]+)-(1[01]|[1-9])-(\d+)$/.exec(location.hash)
  const sample = match && Object.hasOwn(data.scenarios, match[1]) && data.scenarios[match[1]]
  const choice = sample ? sample.deals.findIndex(d => d.id === match[3]) : -1
  slug.value = location.hash === '#outage' ? 'outage' : choice >= 0 ? match[1] : 'delay'
  selected = choice >= 0 ? choice : 0
  limit.value = choice >= 0 ? match[2] : data.default
  render(false)
}

slug.addEventListener('change', () => {
  selected = slug.value === 'wrong_amount' ? 2 : 0
  if (slug.value === 'outage') limit.value = data.default
  render()
})
limit.addEventListener('input', () => render())
get('minus').addEventListener('click', () => { limit.stepDown(); render() })
get('plus').addEventListener('click', () => { limit.stepUp(); render() })
get('reset').addEventListener('click', () => {
  slug.value = 'delay'
  selected = 0
  limit.value = data.default
  render()
})
rows.forEach((row, index) => row.querySelector('button').addEventListener('click', () => {
  selected = index
  render()
}))
get('share').addEventListener('click', async () => {
  const attempt = ++copyId
  manual.hidden = true
  try {
    await navigator.clipboard.writeText(manual.value)
    if (attempt === copyId) feedback.textContent = t('Copied', 'Скопировано')
  } catch {
    if (attempt !== copyId) return
    manual.hidden = false
    manual.focus()
    manual.select()
    feedback.textContent = manual.getAttribute('aria-label')
  }
})
manual.addEventListener('click', () => manual.select())
window.addEventListener('hashchange', () => {
  if (location.hash !== '#main') restore()
})
for (const link of document.querySelectorAll('.example')) {
  link.addEventListener('click', event => {
    if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    event.preventDefault()
    if (location.hash !== link.hash) location.hash = link.hash
    restore()
    slug.focus({ preventScroll: true })
    region.scrollIntoView()
  })
}
restore()
region.hidden = false
for (const list of document.querySelectorAll('.shortcuts')) list.hidden = false
