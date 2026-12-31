import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { bookingClock, clockUrl, readTrials } from './clock.mjs'
import { readStatements } from './clock-practice.mjs'
import { render } from './render.mjs'

const root = new URL('../docs/', import.meta.url)
const csv = readFileSync(new URL('assets/booking-clock.csv', root), 'utf8')
const commands = readFileSync(new URL('assets/booking-statements.csv', root), 'utf8')

test('four clocks come from separate recordings with a confirmed PostgreSQL wait', () => {
  const rows = readStatements(commands)
  assert.equal(rows.length, 40)
  assert.deepEqual(rows[1], [422, 2230, 2502, 4134, 4787])
  for (const [i, [first, wait, start, next, end]] of rows.entries()) {
    assert.ok(0 < first && first < wait && wait < next && next < end)
    const readings = [0, first, next, end]
    assert.equal(readings.filter(time => start > time).length, i % 2 ? 2 : 4)
    assert.deepEqual(readings.map(time => first > time), [true, false, false, false])
    assert.deepEqual(readings.map(time => end > time), [true, true, true, false])
  }
  assert.deepEqual(readStatements(commands.replaceAll('\n', '\r\n')), rows)
})

test('a clock that moves to the wrong side of the lock or a wrong verdict fails the build', () => {
  for (const bad of [commands.slice(0, -4), commands.replace('1,future', '1,crossed'),
    commands.replace('422,2230', '2310,2230'), commands.replace('4134,4787', '4134,4100'),
    commands.replace('2502,4134', '2502,2222'), commands.replace('4787,1,1,0,0', '4787,1,1,1,0')]) {
    assert.notEqual(bad, commands)
    assert.throws(() => readStatements(bad))
  }
})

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
    assert.deepEqual(JSON.parse(html.match(/id="commands">([^<]+)<\/script>/)[1]), readStatements(commands))
    assert.equal((html.match(/<fieldset>/g) ?? []).length, 4)
    assert.ok(html.includes('href="#statements"') && html.includes('id="statements"'))
    const preview = new URL('assets/clock-' + lang + '.png', root)
    const png = readFileSync(preview)
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630])
    assert.ok(html.includes('property="og:image" content="https://chidori31.github.io/chidori31/assets/clock-' + lang + '.png"'))
    assert.doesNotMatch(html,/<script[^>]+src="https?:/)
  })
}
