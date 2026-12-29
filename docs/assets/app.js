// Every scene is a regular anchor target when scripts are disabled.
const groups = [...document.querySelectorAll('[data-replay]')].map(element => ({
  element,
  links: [...element.querySelectorAll('.chooser a')],
  status: element.querySelector('[role=status]'),
  walkthrough: element.closest('.project').querySelector('.case-link'),
}))
const language = document.getElementById('language')

function select(group, active, announce = false) {
  if (group.walkthrough) group.walkthrough.hash = active.hash
  for (const link of group.links) {
    const current = link === active
    const panel = document.getElementById(link.getAttribute('aria-controls'))
    panel.hidden = !current
    if (current) {
      link.setAttribute('aria-current', 'true')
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
  if (target?.classList.contains('screen')) {
    // On a narrow walkthrough the selected result may be a whole screen below its title.
    const compact = document.body.classList.contains('single') && matchMedia('(max-width: 880px)').matches
    target.closest(compact ? '.lab' : '.project').scrollIntoView()
  }
}

for (const group of groups) {
  for (const link of group.links) {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      select(group, link, true)
      history.replaceState(null, '', link.hash)
      language.hash = link.hash
    })
  }
}
restore()
window.addEventListener('hashchange', restore)
window.addEventListener('load', () => {
  // Fragment navigation may run after fonts have changed the layout.
  if (document.getElementById(location.hash.slice(1))?.classList.contains('screen')) restore()
})
