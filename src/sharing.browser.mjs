// Optional companion to examples.test.mjs. Use the same browser as the card renderer.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { clockUrl } from './clock.mjs'
import { deadlinesUrl } from './deadlines.mjs'
import { pageUrl } from './render.mjs'

const pages = new URL('../docs/', import.meta.url)
const types = { json: 'application/json', csv: 'text/csv', zip: 'application/zip', html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css',
  png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2' }

export async function checkSharing(chromium, channel) {
  const browser = await chromium.launch({ channel })
  // Downloads need a shared origin. Only tested routes and assets are served.
  const server = createServer(async (req, res) => {
    try {
      const path = new URL(req.url, 'http://127.0.0.1').pathname.slice(1).replace(/\/$/, '/index.html')
      const valid = /^(?:(?:ru\/)?(?:runbend\/|syncguard\/deadlines\/|training\/clock\/)?index\.html|assets\/runbend-five\.json|assets\/syncguard\.zip|assets\/booking-(?:clock|statements)\.csv|assets\/(?:cards\/)?[a-z0-9_-]+\.(?:png|svg|js|css|woff2))$/
      if (req.method !== 'GET' || !valid.test(path)) throw new Error('Unlisted asset')
      const content = await readFile(new URL(path, pages))
      res.writeHead(200, { 'Content-Type': types[path.split('.').pop()], 'Content-Length': content.length })
      res.end(content)
    } catch {
      res.writeHead(404).end()
    }
  })
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject)
      server.listen(0, '127.0.0.1', resolve)
    })
    const root = 'http://127.0.0.1:' + server.address().port + '/'
    const page = await browser.newPage({ acceptDownloads: true })
    await page.route('**/*', route => route.request().url().startsWith(root) ? route.continue() : route.abort())
    page.setDefaultTimeout(5000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: {
        writeText: async url => {
          if (window.deny) throw new Error('Clipboard unavailable')
          window.lastCopy = url
        },
      } })
    })
    for (const lang of ['en', 'ru']) {
      const prefix = lang === 'ru' ? 'ru/' : ''
      const from = new URL(prefix + 'index.html?local=1', pages)
      await page.goto(root + prefix + 'index.html?local=1')
      const downloads = new Set()
      for (const project of await page.locator('.project').all()) {
        const slug = await project.getAttribute('id')
        const copy = project.locator('.copy-link')
        const field = project.locator('.sharing input')
        const save = project.locator('.save-image')
        for (const option of await project.locator('.chooser a').all()) {
          const id = await option.getAttribute('aria-controls')
          await option.click()
          const expected = pageUrl(lang, slug) + '#' + id
          await copy.click()
          assert.equal(await page.evaluate(() => window.lastCopy), expected)
          const png = await project.locator('.screen:visible').getAttribute('data-png')
          const [image] = await Promise.all([page.waitForEvent('download'), save.click()])
          assert.equal(image.suggestedFilename(), id + '-' + lang + '.png')
          const file = await readFile(await image.path())
          assert.ok(file.equals(await readFile(new URL(png, from))))
          await image.delete()
          downloads.add(id)
          await page.evaluate(() => { window.deny = true })
          await copy.press('Enter')
          await field.waitFor()
          assert.equal(await field.inputValue(), expected)
          assert.ok(await field.evaluate(el => document.activeElement === el &&
            el.selectionStart === 0 && el.selectionEnd === el.value.length))
          await page.evaluate(() => { window.deny = false })
        }
      }
      assert.equal(downloads.size, 30)
      // Allow the browser's own fragment jump to run, including after reload.
      // The title and controls must remain visible above the requested result.
      await page.goto(root + prefix + 'index.html#ci-win')
      for (const refreshed of [false, true]) {
        if (refreshed) await page.reload()
        const top = await page.evaluate(async () => {
          await document.fonts.ready
          await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
          return document.querySelector('#ci-win').closest('.project').getBoundingClientRect().top
        })
        assert.ok(top >= -2 && top < 100, 'project top ' + top)
      }
      // Some browsers can decline address updates. The language switch,
      // download, share URL and walkthrough must still follow the selection.
      await page.evaluate(() => {
        history.replaceState = () => { throw new DOMException('Unavailable', 'SecurityError') }
      })
      await page.locator('#news [aria-controls="draft-limit"]').click()
      assert.equal(await page.locator('#language').evaluate(a => a.hash), '#draft-limit')
      assert.equal(await page.locator('#news .case-link').evaluate(a => a.hash), '#draft-limit')
      assert.equal(await page.locator('#news .save-image').getAttribute('download'), 'draft-limit-' + lang + '.png')
      await page.locator('#news .copy-link').click()
      assert.equal(await page.evaluate(() => window.lastCopy), pageUrl(lang, 'news') + '#draft-limit')

      // Inactive examples above the terminal collapse as the page starts.
      // Direct links should still expose the commands on a narrow phone.
      const size = page.viewportSize()
      await page.setViewportSize({ width: 320, height: 800 })
      await page.goto(root + prefix + 'runbend/index.html#cli')
      const top = await page.evaluate(async () => {
        await document.fonts.ready
        await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
        return document.querySelector('#cli-heading').getBoundingClientRect().top
      })
      assert.ok(top >= 0 && top < 200, 'terminal heading ' + top)
      assert.equal(await page.locator('#language').evaluate(a => a.hash), '#cli')
      const commands = await page.locator('#cli .snippet').all()
      assert.equal(commands.length, 3)
      for (const snippet of commands) {
        const expected = await snippet.locator('code').textContent()
        const copy = snippet.locator('button')
        await copy.press('Enter')
        assert.equal(await page.evaluate(() => window.lastCopy), expected)
        await page.evaluate(() => { window.deny = true })
        await copy.click()
        assert.equal(await page.evaluate(() => getSelection().toString()), expected)
        await page.evaluate(() => { window.deny = false })
      }

      const [runs] = await Promise.all([
        page.waitForEvent('download'), page.locator('#cli a[download][href$="runbend-five.json"]').click(),
      ])
      assert.equal(runs.suggestedFilename(), 'runbend-five.json')
      assert.deepEqual(await readFile(await runs.path()), await readFile(new URL('assets/runbend-five.json', pages)))

      // Changing the deadline by one minute should affect both the deal
      // and the shared URL. A failed health check has no new total.
      await page.goto(root + prefix + 'syncguard/deadlines/#delay-5-5821')
      const outcome = page.locator('#outcome')
      assert.equal(await outcome.innerText(), 'synchronization_delay')
      await page.locator('#plus').press('Enter')
      assert.equal(await outcome.innerText(), 'healthy_match')
      await page.locator('#share').press('Enter')
      assert.equal(await page.evaluate(() => window.lastCopy), deadlinesUrl(lang) + '#delay-6-5821')
      await page.locator('#scenario').selectOption('wrong_amount')
      assert.equal(await outcome.innerText(), 'wrong_amount')
      await page.locator('.deals button').first().click()
      assert.equal(await page.locator('#language').evaluate(a => a.hash), '#wrong_amount-6-5821')
      const other = lang === 'ru' ? 'en' : 'ru'
      await page.locator('#language').click()
      await page.locator('html[lang="' + other + '"] #scenario').waitFor()
      assert.equal(await page.locator('#limit').inputValue(), '6')
      assert.equal(await page.locator('#scenario').inputValue(), 'wrong_amount')
      await page.locator('#scenario').selectOption('outage')
      assert.ok(await page.locator('#board').isHidden())
      assert.ok(await page.locator('#unavailable').isVisible())
      assert.ok(await page.locator('#limit').isDisabled())
      await page.evaluate(() => { window.deny = true })
      await page.locator('#share').press('Enter')
      const manual = page.locator('#manual')
      await manual.waitFor()
      assert.equal(await manual.inputValue(), deadlinesUrl(other) + '#outage')
      const [archive] = await Promise.all([
        page.waitForEvent('download'), page.locator('a[download][href$="syncguard.zip"]').click(),
      ])
      assert.equal(archive.suggestedFilename(), 'syncguard.zip')
      const zipped = await readFile(await archive.path())
      assert.ok(zipped.equals(await readFile(new URL('assets/syncguard.zip', pages))))
      await archive.delete()

      // Copy a one-microsecond boundary and replay it in the other language.
      await page.goto(root + prefix + 'training/clock/#crossed-1')
      const opens = id => page.locator('#' + id).evaluate(el => !el.classList.contains('closed'))
      assert.equal(await opens('tx'), true)
      assert.equal(await opens('wall'), false)
      await page.locator('[data-mode="future"]').press('Enter')
      assert.equal(await opens('wall'), true)
      await page.locator('[data-mode="try"]').press('Enter')
      const cut = page.locator('#cut')
      assert.equal(await cut.inputValue(), '6638')
      assert.equal(await opens('wall'), false)
      await cut.press('ArrowRight')
      assert.equal(await opens('wall'), true)
      await page.locator('#copy').press('Enter')
      assert.equal(await page.evaluate(() => window.lastCopy), clockUrl(lang) + '#try-1-6639')
      await page.locator('#language').click()
      await page.locator('html[lang="' + other + '"] #cut').waitFor()
      assert.equal(await cut.inputValue(), '6639')
      await cut.press('Home')
      assert.equal(await opens('tx'), false)
      assert.equal(await opens('wall'), false)
      await page.locator('[data-mode="crossed"]').click()
      await page.locator('#prev').press('Enter')
      assert.equal(await page.locator('#run').inputValue(), '20')
      await page.evaluate(() => { window.deny = true })
      await page.locator('#copy').press('Enter')
      assert.equal(await page.locator('#fallback').inputValue(), clockUrl(other) + '#crossed-20')
      const [csv] = await Promise.all([
        page.waitForEvent('download'), page.locator('a[download][href$="booking-clock.csv"]').click(),
      ])
      assert.ok((await readFile(await csv.path())).equals(await readFile(new URL('assets/booking-clock.csv', pages))))
      await csv.delete()

      await page.locator('a[href="#statements"]').click()
      await page.waitForFunction(() => document.getElementById('language').hash === '#statements')
      assert.equal(await page.locator('#run').inputValue(), '20')
      const decisions = page.locator('#predict fieldset')
      for (const [mode, mask] of [['crossed','1100'], ['future','1111'], ['first','1000'], ['check','1110']]) {
        await page.locator('#when').selectOption(mode)
        assert.equal(await page.locator('#predict :checked').count(), 0)
        for (const [i, allowed] of [...mask].entries()) {
          await decisions.nth(i).locator('input').nth(allowed === '1' ? 0 : 1).check()
        }
        assert.equal(await page.locator('#predict [data-right=yes]').count(), 4)
      }
      await page.locator('#restart').click()
      assert.equal(await page.locator('#predict :checked').count(), 0)
      const [trials] = await Promise.all([
        page.waitForEvent('download'), page.locator('a[download][href$="booking-statements.csv"]').click(),
      ])
      assert.ok((await readFile(await trials.path())).equals(await readFile(new URL('assets/booking-statements.csv', pages))))
      await trials.delete()
      await page.setViewportSize(size)
    }
    assert.deepEqual(errors, [])
  } finally {
    server.close()
    server.closeAllConnections()
    await browser.close()
  }
}
