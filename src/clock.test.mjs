import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { bookingClock, clockUrl, readTrials } from './clock.mjs'
import { render } from './render.mjs'

const root = new URL('../docs/', import.meta.url)
const csv = readFileSync(new URL('assets/booking-clock.csv', root), 'utf8')

test('each control and crossed deadline matches the two recorded PostgreSQL checks', () => {
  const traces = readTrials(csv)
  assert.equal(traces.length, 40)
  assert.deepEqual(traces[1], [1477, 4379, 6638])
  for (const [i, [wait, start, check]] of traces.entries()) {
    assert.ok(wait > 0 && wait < check && wait < start)
    assert.equal(start > check, i % 2 === 0)
  }
  assert.deepEqual(readTrials(csv.replaceAll('\n', '\r\n')), traces)
})

test('incomplete or inconsistent traces fail the static build', () => {
  for (const bad of [csv.trim().split('\n').slice(0, -1).join('\n'), csv.replace('1,future','2,future'),
    csv.replace('1.477', '1.4771'), csv.replace('4.379','0.001'), csv.replace('open,open','open,closed'),
    csv.replace('closed','open'), csv.replace('1.477','<script>')]) {
    assert.notEqual(bad, csv)
    assert.throws(() => readTrials(bad))
  }
})

for (const lang of ['en', 'ru']) {
  test(lang + ' · the booking clock opens on the first SQL trial without JavaScript', () => {
    const path = (lang === 'ru' ? 'ru/' : '') + 'training/clock/index.html'
    const html = readFileSync(new URL(path, root), 'utf8').replaceAll('\r', '')
    assert.equal(bookingClock(lang), html)
    assert.ok(html.includes('rel="canonical" href="' + clockUrl(lang) + '"'))
    assert.ok(html.includes(lang === 'ru' ? '4,379 &gt; 6,638 → нет' : '4.379 &gt; 6.638 → no'))
    assert.ok(html.includes('docker compose run --rm clock'))
    assert.ok(render(lang, 'training').includes(clockUrl(lang)))
    assert.ok(render(lang).includes(clockUrl(lang)))
    assert.deepEqual(JSON.parse(html.match(/id="traces">([^<]+)<\/script>/)[1]),readTrials(csv))
    const preview = new URL('assets/clock-' + lang + '.png', root)
    const png = readFileSync(preview)
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630])
    assert.ok(html.includes('property="og:image" content="https://chidori31.github.io/chidori31/assets/clock-' + lang + '.png"'))
    assert.doesNotMatch(html,/<script[^>]+src="https?:/)
  })
}
