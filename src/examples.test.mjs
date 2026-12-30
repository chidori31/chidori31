import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import test from 'node:test'
import { pageUrl, render } from './render.mjs'
import { titles } from './cards.mjs'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')
const data = JSON.parse(read('./observations.json'))
const samples = JSON.parse(read('./samples.json'))
const publicDir = new URL('../docs/', import.meta.url)

test('elapsed CI time follows the last matrix job, then the 3s delay and 4s check', () => {
  for (const run of Object.values(data.runs)) {
    assert.equal(run.observed, Math.max(...run.rows.map(row => row[1])) + 7)
    assert.equal(run.projected, Math.max(...run.rows.map(row => row[2])) + 7)
    assert.equal(run.observed - run.projected, run.saved)
    assert.ok(run.workSaved >= run.saved)
    for (const [start, end, projected] of run.rows) {
      assert.ok(start <= projected && projected <= end)
    }
  }
  assert.equal(data.runs.win.saved, 0)
  assert.equal(data.runs.mac.projected, 218)
  assert.equal(data.runs.both.projected, 199)
  assert.equal(data.runs.step.workSaved, 172)
  assert.equal(data.runs.step.saved, 51)
})

test('the replay links to both languages of the eleven-run follow-up', () => {
  for (const lang of ['en','ru']) {
    const url = 'https://chidori31.github.io/runbend/series/' + (lang === 'ru' ? 'ru/' : '')
    assert.ok(render(lang).includes(`href="${url}"`))
  }
})

test('the confirmed booking includes the captured 45-minute class and no attendee details', () => {
  const event = read('../docs/assets/workout.ics')
  assert.equal(event.replaceAll('\r\n','').includes('\n'), false)
  assert.match(event, /SUMMARY:Мобильность\r\n/)
  assert.match(event, /DTSTART:20261230T060000Z\r\nDTEND:20261230T064500Z\r\n/)
  assert.match(event, /STATUS:CONFIRMED\r\n/)
  assert.doesNotMatch(event, /ATTENDEE|ORGANIZER|MAILTO|PHONE|VALARM/i)
  for (const lang of ['en','ru']) {
    const html = render(lang)
    assert.equal(html.split('workout.ics').length,2)
    const position = html.indexOf('workout.ics')
    assert.ok(position > html.indexOf('id="queue-confirmed"'))
    assert.ok(position < html.indexOf('id="queue-return"'))
  }
})

test('the outage has no observations and preserves unresolved findings', () => {
  const { baseline, outage, healthy } = data.checks
  for (const check of [baseline, healthy]) {
    const risk = check.rows.reduce((sum, [, deal, order]) => sum + deal - (order ?? 0), 0)
    assert.equal(check.risk, risk)
    assert.equal(check.open, check.rows.filter(([, deal, order]) => deal !== order).length)
    assert.equal(check.checked, check.rows.length)
  }
  assert.deepEqual([baseline.risk, healthy.risk], [194000, 0])
  assert.equal(outage.status, 'UNKNOWN')
  assert.deepEqual(outage.rows, [])
  assert.equal(outage.checked, 0)
  assert.equal(outage.risk, baseline.risk)
  assert.equal(outage.open, baseline.open)
})

test('the example report references both terms and no raw text appears on refusal', () => {
  const md = read('../docs/assets/terms-report.md')
  for (const [status, report] of Object.entries(data.terms)) {
    assert.equal(report.exitCode, status === 'consistent' ? 0 : 3)
  }
  for (const row of data.terms.conflict.terms) {
    for (const text of row) assert.ok(md.includes(text))
  }
  assert.deepEqual(data.terms.insufficient_evidence.terms, [])
  assert.match(md, /conflict/)
})

test('each agreement scenario downloads its own self-contained CLI report in both guides', () => {
  for (const [status, example] of Object.entries(data.terms)) {
    const file = 'terms-' + status + '.html'
    const report = read('../docs/assets/' + file)
    assert.ok(report.includes('<code>' + status + '</code>'))
    assert.equal((report.match(/<article /g) || []).length, example.terms.length)
    assert.ok(report.includes("default-src 'none'") && report.includes('@media print'))
    assert.doesNotMatch(report, /<script|https?:\/\//i)
    for (const row of example.terms) {
      for (const value of row) assert.ok(report.includes(value))
    }
    if (!example.terms.length) {
      assert.match(report, /1 из 2/)
      assert.doesNotMatch(report, /подписания|contract|annex/)
    }
    for (const lang of ['en', 'ru']) {
      for (const slug of ['', 'documents']) {
        const panel = render(lang, slug).split('id="terms-' + status + '"')[1].split('<p class="note">')[0]
        assert.ok(panel.includes('assets/' + file + '"'))
        assert.equal((panel.match(/<a download /g) || []).length, 1)
      }
    }
  }
})

test('the two matching order lines keep the unpriced amount blank', () => {
  const [header, priced, pending, last] = read('../docs/assets/tees.csv').split('\r\n')
  assert.ok(header.startsWith('\uFEFF'))
  assert.match(priced, /"5880,00"/)
  assert.ok(priced.includes(data.order[0][0]))
  assert.ok(pending.includes(data.order[1][0]))
  assert.ok(pending.endsWith(';"";"";"";"";""'))
  assert.equal(last, '')
})

test('English order data matches the same invoice and the CSV exported by the English demo', () => {
  const [header, priced, pending, last] = read('../docs/assets/tees-en.csv').split('\r\n')
  assert.ok(header.startsWith('\uFEFF"Requested item","Status"'))
  assert.equal(last, '')
  assert.ok(priced.includes(data.orderEn[0][0]))
  assert.ok(pending.includes(data.orderEn[1][0]))
  assert.ok(priced.includes('"DEMO-005","980.00","5880.00"'))
  assert.ok(pending.endsWith(',"","","","",""'))
  const facts = rows => rows.map(([, ...values]) => values)
  assert.deepEqual(facts(data.orderEn), facts(data.order))
  for (const [lang, prefix, name] of [['en', 'en/', 'tees-en.csv'], ['ru', '', 'tees.csv']]) {
    const url = 'https://chidori31.github.io/buyer-cabinet/' + prefix
    const page = render(lang, 'buyer')
    assert.ok(page.includes(`href="${url}#paid/pending"`))
    for (const source of [page, render(lang)]) {
      assert.ok(source.includes(`href="${url}"`))
      assert.ok(source.includes('assets/' + name))
    }
  }
})

test('one class seat stays occupied while the queue advances in order', () => {
  const { full, promoted, confirmed, return: returning } = data.queue
  for (const state of Object.values(data.queue)) {
    const active = state.participants.filter(([status]) => status === 'CONFIRMED' || status === 'RESERVED')
    const waiting = state.participants.filter(([status]) => status === 'WAITLISTED')
    assert.equal(active.length, state.occupied)
    assert.equal(state.occupied, 1)
    assert.equal(state.capacity, 1)
    assert.equal(waiting.length, state.waiting)
    assert.deepEqual(waiting.map(([, p]) => p).sort(), waiting.map((_, i) => i + 1))
  }
  assert.deepEqual(full.participants[1], ['WAITLISTED', 1])
  assert.deepEqual(promoted.participants, [[null, null], ['RESERVED', null], ['WAITLISTED', 1]])
  assert.deepEqual(confirmed.participants[1], ['CONFIRMED', null])
  assert.deepEqual(returning.participants[0], ['WAITLISTED', 2])
  assert.deepEqual(returning.participants[2], ['WAITLISTED', 1])
})

test('omission, clearing, invalid null and duplicate serial have distinct outcomes', () => {
  const { omit, clear, required, conflict } = data.patch
  assert.deepEqual(omit.request, {})
  assert.deepEqual(clear.request, { owner_id: null })
  assert.deepEqual(required.request, { status: null })
  assert.deepEqual(conflict.request, { serial_number: 'LAB-2', owner_id: null })
  assert.deepEqual([omit, clear, required, conflict].map(r => r.code), [200, 200, 422, 409])
  for (const result of [omit, clear, required, conflict]) {
    assert.equal(result.assigned, result !== clear)
    assert.equal(result.serial, 'LAB-PATCH')
    assert.equal(result.status, 'active')
  }
})

test('both news entry points open the matching editor and keep the original report', () => {
  for (const lang of ['en', 'ru']) {
    const url = 'https://chidori31.github.io/university-news-crossposter/' + (lang === 'en' ? '#en' : '')
    for (const page of [render(lang), render(lang, 'news')]) {
      assert.ok(page.includes(`class="button" href="${url}"`))
      assert.match(page, /<a download href="[^"]*assets\/workshop\.html">/)
    }
    const profile = read(lang === 'en' ? '../README.md' : '../README.ru.md')
    assert.ok(profile.includes(`](${url})`))
  }
})

test('one additional HTML character changes the Telegram decision while VK depends on media', () => {
  const { text, photo, limit, separate } = samples.drafts
  for (const draft of [text, photo, limit, separate]) {
    assert.equal(draft.vk, draft.attachments ? 'blocked' : 'text')
    assert.equal(draft.max, draft.attachments ? 'with_media' : 'text')
    assert.equal(draft.characters - draft.plain, 30)
  }
  assert.equal(photo.characters, text.characters)
  assert.equal(text.telegram, 'text')
  assert.equal(limit.telegram, 'caption')
  assert.equal(separate.telegram, 'separate')
  assert.equal(limit.characters, 1024)
  assert.equal(separate.characters, 1025)
  const report = read('../docs/assets/workshop.html')
  assert.ok(report.includes('HTML · ' + photo.characters + ' знак'))
  assert.ok(report.includes('Текст · ' + photo.plain + ' знак'))
  assert.doesNotMatch(report, /<(script|form|iframe|img|a)\b/i)
})

test('three mutually exclusive instructor filters cover the group and reviews only show for completed rows', () => {
  const { all, waiting, active, complete } = samples.roster
  assert.deepEqual([...waiting.ids, ...active.ids, ...complete.ids].sort((a,b) => a-b), all.ids)
  assert.equal(new Set(all.ids).size, 8)
  assert.equal(complete.ids.length, 4)
  for (const row of [all, waiting, active, complete]) {
    assert.equal(row.review, row.ids.filter(id => complete.ids.includes(id)).length)
  }
})

test('the four-minute target removes less job time and saves more waiting than the repeated-step change', () => {
  const a = data.runs.step
  const b = {projected: 240, saved: 136, workSaved: 136}
  assert.equal(a.observed, b.projected + b.saved)
  for (const [key, delta] of Object.entries(samples.comparison)) assert.equal(b[key] - a[key], delta)
})

for (const [lang, file] of [['en', 'index.html'], ['ru', 'ru/index.html']]) {
  test(`${lang} page is up to date and all local targets exist`, () => {
    const built = read('../docs/' + file)
    assert.equal(built, render(lang), 'Run node src/build.mjs')
    const ids = [...built.matchAll(/ id="([^"]+)"/g)].map(match => match[1])
    assert.equal(ids.length, new Set(ids).size)
    const keys = [...built.matchAll(/ aria-controls="([^"]+)"/g)].map(match => match[1])
    assert.equal(keys.length, 30)
    assert.equal(built.match(/<section class="project"/g)?.length, 8)
    assert.match(built, /a_job=161260266313&amp;a_cut=50/)
    for (const key of keys) assert.ok(ids.includes(key), key)
    const from = new URL(file, publicDir)
    for (const [, target] of built.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      if (target.startsWith('https://')) continue
      if (target.startsWith('#')) {
        assert.ok(ids.includes(target.slice(1)), target)
        continue
      }
      const resource = new URL(target.endsWith('/') ? target + 'index.html' : target, from)
      assert.ok(resource.href.startsWith(publicDir.href) && existsSync(resource), target)
    }
    assert.ok(existsSync(new URL('assets/preview.png', publicDir)))
    assert.doesNotMatch(built, /<script[^>]+src="https?:/)
  })
}

const site = 'https://chidori31.github.io/chidori31/'
const slugs = ['runbend', 'syncguard', 'documents', 'buyer', 'training', 'campusops', 'news', 'vsm']

for (const lang of ['en', 'ru']) {
  test(`${lang} · every selected result can be shared as a localized walkthrough link and a 1200×630 PNG`, () => {
    const prefix = lang === 'ru' ? 'ru/' : ''
    const index = render(lang)
    const seen = new Set()
    const images = new Set()
    assert.equal((index.match(/class="sharing" hidden/g) ?? []).length, slugs.length)
    for (const slug of slugs) {
      const standalone = render(lang, slug)
      const root = `data-permalink="${site}${prefix}${slug}/"`
      assert.ok(standalone.includes(root) && index.includes(root))
      assert.match(standalone, /<input .*readonly.*hidden/)
      for (const [, id, path] of standalone.matchAll(/class="screen" id="([^"]+)" data-png="([^"]+)"/g)) {
        const url = new URL(path, new URL(prefix + slug + '/index.html', publicDir))
        assert.ok(url.href.startsWith(new URL('assets/cards/', publicDir).href))
        assert.ok(url.pathname.endsWith('-' + lang + '.png'))
        assert.ok(index.includes(`id="${id}" data-png="${path.slice(3)}"`))
        const bytes = readFileSync(url)
        assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [1200, 630])
        seen.add(id)
        images.add(url.href)
      }
    }
    assert.equal(seen.size, 30)
    assert.deepEqual([...seen].sort(), Object.keys(titles).sort())
    const headlines = Object.values(titles).map(pair => pair[lang === 'ru' ? 1 : 0])
    assert.equal(new Set(headlines).size, 30)
    assert.equal(images.size, 30)
  })
}

for (const lang of ['en', 'ru']) {
  const prefix = lang === 'ru' ? 'ru/' : ''
  const other = lang === 'ru' ? '' : 'ru/'
  for (const [index, slug] of slugs.entries()) {
    test(`${lang} · ${slug} has a standalone walkthrough, working links and a preview`, () => {
      const file = prefix + slug + '/index.html'
      const from = new URL(file, publicDir)
      const built = read('../docs/' + file)
      assert.equal(built, render(lang, slug), 'Run node src/build.mjs')
      assert.equal((built.match(/<h1 /g) || []).length, 1)
      assert.match(built, /<h2 class="mode">/)
      assert.doesNotMatch(built, /<h3 class="mode">/)
      assert.equal((built.match(/ data-replay/g) || []).length, 1)
      assert.equal((built.match(/class="guide-step"/g) || []).length, 2)
      const ids = [...built.matchAll(/ id="([^"]+)"/g)].map(m => m[1])
      assert.equal(ids.length, new Set(ids).size)
      for (const [, target] of built.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
        if (target.startsWith('https://')) continue
        if (target.startsWith('#')) {
          assert.ok(ids.includes(target.slice(1)), target)
          continue
        }
        const file = new URL(target.endsWith('/') ? target + 'index.html' : target, from)
        assert.ok(file.href.startsWith(publicDir.href) && existsSync(file), target)
      }
      const language = built.match(/<a id="language"[^>]+ href="([^"]+)"/)[1]
      assert.equal(new URL(language, from).href, new URL(other + slug + '/', publicDir).href)
      assert.ok(built.includes(`rel="canonical" href="${site}${prefix}${slug}/"`))
      assert.ok(built.includes(`hreflang="en" href="${site}${slug}/"`))
      assert.ok(built.includes(`hreflang="ru" href="${site}ru/${slug}/"`))
      const card = `assets/cards/${slug}-${lang}.png`
      assert.ok(built.includes(`property="og:image" content="${site}${card}"`))
      const png = readFileSync(new URL(card, publicDir))
      assert.equal(png.toString('ascii', 1, 4), 'PNG')
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630])
      assert.ok(built.includes(`../${slugs[(index + 1) % slugs.length]}/`))
      assert.ok(render(lang).includes(`class="case-link" href="${slug}/"`))
      assert.doesNotMatch(built, /<script[^>]+src="https?:/)
    })
  }
}

test('the sitemap lists the two indexes and each localized case exactly once', () => {
  const urls = [...read('../docs/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1])
  const expected = ['', 'ru/'].flatMap(prefix => [
    site + prefix,
    ...slugs.map(slug => site + prefix + slug + '/'),
    site + prefix + 'syncguard/deadlines/',
    site + prefix + 'training/clock/',
  ])
  assert.deepEqual(urls.sort(), expected.sort())
  assert.throws(() => render('en', 'missing'), RangeError)
})

test('every page has its own title, description and language for link previews', () => {
  const pageTitles = new Set()
  const summaries = new Set()
  for (const [lang, locale, alternate] of [['en', 'en_US', 'ru_RU'], ['ru', 'ru_RU', 'en_US']]) {
    for (const slug of ['', ...slugs]) {
      const page = render(lang, slug)
      const heading = page.match(/<title>([^<]+)<\/title>/)[1]
      const summary = page.match(/<meta name="description" content="([^"]+)">/)[1]
      assert.ok(page.includes(`property="og:title" content="${heading}"`))
      assert.ok(page.includes(`property="og:description" content="${summary}"`))
      assert.ok(page.includes(`property="og:locale" content="${locale}"`))
      assert.ok(page.includes(`property="og:locale:alternate" content="${alternate}"`))
      assert.ok(!pageTitles.has(heading) && !summaries.has(summary))
      pageTitles.add(heading)
      summaries.add(summary)
    }
  }
})

test('standalone guides link to a reviewed example for further reading', () => {
  for (const lang of ['en', 'ru']) {
    assert.ok(render(lang, 'runbend').includes('github.com/chidori31/runbend/pull/3"'))
    assert.ok(render(lang, 'syncguard').includes('github.com/chidori31/SyncGuard/pull/2"'))
    assert.match(render(lang, 'syncguard'), /SyncGuard\/blob\/main\/README(?:\.en)?\.md#(?:try-the-rules-without-docker|сверка-без-docker)"/)
    assert.match(render(lang, 'documents'), /release\/document-intelligence\/README(?:\.en)?\.md#(?:compare-a-specific-pair|как-выбрать-документы-для-сравнения)"/)
  }
})

test('the offline CLI walkthrough has three exact commands, a versioned download and static previews', () => {
  const commands = [
    'node runbend.mjs --demo --step "Test serve" --vs --target 4m',
    'node runbend.mjs --series --demo --step "Test serve"',
    'node runbend.mjs --series --demo --job "Build&Test: node-26, macos-latest" --explain'
  ]
  for (const lang of ['en', 'ru']) {
    const html = render(lang, 'runbend')
    assert.ok(html.includes('id="cli"'))
    assert.ok(html.includes('https://github.com/chidori31/runbend/releases/download/v0.4.0/runbend.mjs'))
    const snippets = [...html.matchAll(/<code data-command>(.*?)<\/code>/g)]
    assert.deepEqual(snippets.map(m => m[1].replace(/<\/?span>/g, '').replaceAll('&amp;', '&')), commands)
    assert.equal((html.match(/data-copy-command hidden/g) || []).length, 3)
    assert.ok(html.includes('assets/runbend-cli.png"'))
    assert.ok(html.includes('assets/runbend-cli.gif"'))
    assert.ok(html.includes('assets/runbend-cli-series.png"'))
    assert.ok(!render(lang).includes('data-copy-command'))
    assert.ok(!render(lang, 'syncguard').includes('data-copy-command'))
    const profile = read(lang === 'en' ? '../README.md' : '../README.ru.md')
    assert.ok(profile.includes(pageUrl(lang, 'runbend') + '#cli'))
    for (const n of [3,5,7]) assert.ok(profile.includes('https://github.com/chidori31/runbend/pull/' + n))
    assert.ok(profile.includes('https://github.com/chidori31/runbend/issues/8'))
    const demo='https://chidori31.github.io/runbend/series/'+(lang==='ru'?'ru/':'')+'#work'
    assert.ok(profile.includes(demo))
    assert.ok(html.includes(demo))
  }
  for (const name of ['runbend-cli.png', 'runbend-cli-series.png']) {
    const png = readFileSync(new URL('assets/' + name, publicDir))
    assert.equal(png.toString('ascii', 1, 4), 'PNG')
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1152, 805])
  }
  const gif = readFileSync(new URL('assets/runbend-cli.gif', publicDir))
  assert.equal(gif.toString('ascii', 0, 6), 'GIF89a')
  assert.deepEqual([gif.readUInt16LE(6), gif.readUInt16LE(8)], [1152, 805])
})

test('five public builds compare publication and a parallel job with start gaps held fixed', () => {
  const cases = JSON.parse(read('../docs/assets/runbend-five.json'))
  const attempts = ['52609141706','52844853122','52848910711','52850348045','52854067007']
  assert.deepEqual(cases.map(item => item.source), attempts.map(id => `https://github.com/chidori31/runbend/actions/runs/${id}/attempts/1`))
  const gains = cases.map(run => {
    assert.equal(run.format, 'runbend/v1')
    assert.equal(run.model, 'needs')
    assert.equal(run.skipped, 0)
    const deploy = run.jobs.find(job => job.name === 'Publish viewer')
    const checks = run.jobs.filter(job => job !== deploy)
    assert.equal(checks.length, 4)
    assert.deepEqual(new Set(deploy.needs), new Set(checks.map(job => job.id)))
    assert.ok(checks.every(job => job.needs.length === 0))
    const mac = checks.find(job => job.name === 'Tests on macos-latest with Node 26')
    const gate = Math.max(...checks.map(job => job.start + job.duration))
    const earlier = Math.max(...checks.map(job => job.start + job.duration - (job === mac ? Math.floor(job.duration / 2) : 0)))
    assert.ok(deploy.start >= gate)
    return [deploy.start + deploy.duration, Math.floor(deploy.duration / 2), gate - earlier]
  })
  assert.deepEqual(gains, [[346,4,12],[58,5,0],[347,5,7],[348,5,12],[81,4,0]])
  for (const lang of ['en','ru']) {
    const url = 'https://chidori31.github.io/runbend/rank/' + (lang === 'ru' ? 'ru/' : '')
    assert.ok(render(lang).includes(`href="${url}"`))
    assert.ok(render(lang, 'runbend').includes(`href="${url}"`))
    assert.ok(render(lang, 'runbend').includes('assets/runbend-five.json" download'))
  }
})
