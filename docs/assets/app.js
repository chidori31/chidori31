// Every scene is a regular anchor target when scripts are disabled.
const groups = [...document.querySelectorAll('[data-replay]')].map(element => ({
  element,
  links: [...element.querySelectorAll('.chooser a')],
  status: element.querySelector('[role=status]'),
  walkthrough: element.closest('.project').querySelector('.case-link'),
  share: element.querySelector('.sharing'),
  image: element.querySelector('.save-image'),
  manual: element.querySelector('.sharing input'),
  button: element.querySelector('.copy-link'),
  label: element.querySelector('.copy-link span'),
  pending: 0,
}))
const language = document.getElementById('language')
const local = (en, ru) => document.documentElement.lang === 'ru' ? ru : en

function resetCopy(group) {
  group.pending++
  group.manual.hidden = true
  group.label.textContent = local('Copy link', 'Копировать ссылку')
}

async function copyResult(group) {
  resetCopy(group)
  const attempt = group.pending
  const url = group.manual.value
  try {
    await navigator.clipboard.writeText(url)
    if (attempt !== group.pending) return
    group.manual.hidden = true
    group.label.textContent = local('Copied', 'Скопировано')
    group.status.textContent = local('Link copied', 'Ссылка скопирована')
    setTimeout(() => {
      if (attempt === group.pending) resetCopy(group)
    }, 2400)
  } catch {
    if (attempt !== group.pending) return
    group.manual.hidden = false
    group.manual.focus()
    group.manual.select()
    group.status.textContent = group.manual.getAttribute('aria-label')
  }
}

function select(group, active, announce = false) {
  if (group.walkthrough) group.walkthrough.hash = active.hash
  // Share the selected public case only, even when viewing the site from a local folder.
  resetCopy(group)
  group.manual.value = group.element.closest('.project').dataset.permalink + active.hash
  group.share.hidden = false
  for (const link of group.links) {
    const current = link === active
    const panel = document.getElementById(link.getAttribute('aria-controls'))
    panel.hidden = !current
    if (current) {
      link.setAttribute('aria-current', 'true')
      group.image.href = panel.dataset.png
      group.image.download = panel.id + '-' + document.documentElement.lang + '.png'
      if (announce) {
        const summary = panel.querySelector('[data-summary]').innerText.replace(/\s+/g, ' ')
        group.status.textContent = [link.textContent, summary, panel.querySelector('.note').textContent].join('. ')
      }
    } else {
      link.removeAttribute('aria-current')
    }
  }
  group.element.classList.add('ready')
}

function restore() {
  const hash = location.hash
  for (const group of groups) {
    const active = group.links.find(link => link.hash === hash)
    if (active || !group.element.classList.contains('ready')) {
      select(group, active ?? group.links[0])
    }
  }
  const target = document.getElementById(hash.slice(1))
  language.hash = target ? hash : ''
  align(target)
}

function align(target) {
  // Hiding the inactive examples also moves the terminal below them.
  if (target?.id === 'cli') target.scrollIntoView()
  if (target?.classList.contains('screen')) {
    // On a narrow walkthrough the selected result may be a whole screen below its title.
    const compact = document.body.classList.contains('single') && matchMedia('(max-width: 880px)').matches
    const start = target.closest(compact ? '.lab' : '.project')
    // WebKit can repeat the native jump to the fragment after load. Give that
    // target the same top inset as its controls, including wrapped headings.
    const offset = target.getBoundingClientRect().top - start.getBoundingClientRect().top
    target.style.scrollMarginTop = (offset + parseFloat(getComputedStyle(start).scrollMarginTop)) + 'px'
    start.scrollIntoView()
  }
}

for (const group of groups) {
  group.button.addEventListener('click', () => copyResult(group))
  group.manual.addEventListener('click', () => group.manual.select())
  for (const link of group.links) {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      select(group, link, true)
      language.hash = link.hash
      if (location.hash === link.hash) return
      try {
        history.replaceState(null, '', link.hash)
      } catch (error) {
        // A rate-limited address bar must not break the selected example.
        // The share and language links above already contain the new target.
        if (error.name !== 'SecurityError') throw error
      }
    })
  }
}
restore()
window.addEventListener('hashchange', restore)
// Reopening the current step fires no hashchange. Its layout may have changed
// since the reader last followed the link (for example after rotating a phone).
for (const step of document.querySelectorAll('.guide-step')) {
  step.addEventListener('click', event => {
    if (step.hash !== location.hash || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    restore()
  })
}
// A following load or late font swap can move the native jump away from
// the selected panel. Re-align the original link only until the reader acts.
const entryHash = location.hash
const entry = document.getElementById(entryHash.slice(1))
if (entry?.id === 'cli' || entry?.classList.contains('screen')) {
  const reading = new AbortController()
  const cancel = () => reading.abort()
  for (const event of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'hashchange', 'pagehide']) {
    window.addEventListener(event, cancel, { signal: reading.signal, passive: true })
  }
  window.addEventListener('load', () => {
    if (reading.signal.aborted) return
    align(entry)
    document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (!reading.signal.aborted && entryHash === location.hash) align(entry)
      cancel()
    }))
  }, { once: true, signal: reading.signal })
}

// Copy only the visible local command, with no trailing newline.
const terminal = document.getElementById('cli')
if (terminal) {
  const feedback = terminal.querySelector('.copy-feedback')
  let pending = 0
  for (const button of terminal.querySelectorAll('[data-copy-command]')) {
    const command = button.parentElement.querySelector('[data-command]')
    button.hidden = false
    button.addEventListener('click', async () => {
      const current = ++pending
      feedback.textContent = ''
      try {
        await navigator.clipboard.writeText(command.textContent)
        if (current !== pending) return
        feedback.textContent = local('Command copied', 'Команда скопирована')
      } catch {
        if (current !== pending) return
        const range = document.createRange()
        range.selectNodeContents(command)
        const selection = window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        feedback.textContent = local('Copy the selected command manually.', 'Скопируйте выделенную команду вручную.')
      }
      setTimeout(() => {
        if (current === pending) feedback.textContent = ''
      }, 3500)
    })
  }
}
