import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { deadlines, deadlinesUrl } from './deadlines.mjs'
import { render } from './render.mjs'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')
const data = JSON.parse(read('syncguard-checks.json'))
const check = (name, minutes) => data.scenarios[name].checks.find(c => c.limit === minutes)

test('Check the three different zeroes at the default five-minute limit', () => {
  assert.equal(data.default, 5)
  const expected = {
    healthy: ['0.00', 0, 'healthy_match'],
    pending: ['0.00', 0, 'pending'],
    delay: ['0.00', 1, 'synchronization_delay'],
    baseline: ['194000.00', 2, 'missing_target'],
    wrong_amount: ['10000.00', 1, 'wrong_amount'],
    duplicate: ['184000.00', 1, 'duplicate_target'],
  }
  for (const [name, values] of Object.entries(expected)) {
    const sample = check(name, data.default)
    const row = sample.rows[name === 'wrong_amount' ? 2 : 0]
    assert.deepEqual([sample.total, sample.violations, row.outcome], values, name)
  }
  assert.deepEqual(data.scenarios.outage, { available: false, deals: [], checks: [] })
})

test('Arriving at the deadline succeeds, still missing at the deadline fails', () => {
  assert.equal(check('delay', 5).rows[0].outcome, 'synchronization_delay')
  assert.equal(check('delay', 6).rows[0].outcome, 'healthy_match')
  assert.equal(check('pending', 3).rows[0].outcome, 'pending')
  assert.equal(check('pending', 2).rows[0].outcome, 'missing_target')
  assert.equal(check('baseline', 10).total, '194000.00')
  assert.equal(check('baseline', 11).total, '10000.00')
})

test('The evidence supports all 198 decisions, including precedence and monetary totals', () => {
  let reviewed = 0
  assert.equal(data.start, '2026-01-01T09:00:00+00:00')
  assert.equal(data.checked, 10)
  const cents = str => {
    assert.match(str, /^\d+\.\d\d$/)
    return Number(str.replace('.', ''))
  }
  for (const [name, sample] of Object.entries(data.scenarios)) {
    if (name === 'outage') continue
    assert.deepEqual(sample.deals.map(d => d.id), ['5821', '5822', '5823'])
    assert.deepEqual(sample.checks.map(c => c.limit), Array.from({ length: 11 }, (_, i) => i + 1))
    for (const { limit, total, violations, rows } of sample.checks) {
      let sum = 0
      assert.equal(rows.length, 3)
      rows.forEach((result, index) => {
        const { orders, won, amount } = sample.deals[index]
        const deadline = won + limit
        assert.equal(result.deadline, deadline)
        let expected = 'healthy_match'
        let risk = 0
        if (!orders.length) {
          expected = deadline > data.checked ? 'pending' : 'missing_target'
          if (expected === 'missing_target') risk = cents(amount)
        } else if (orders.length > 1) {
          assert.equal(new Set(orders.map(o => o.id)).size, 2)
          assert.equal(new Set(orders.map(o => o.created + '/' + o.amount)).size, 1)
          expected = 'duplicate_target'
          risk = cents(amount)
        } else if (orders[0].amount !== amount) {
          expected = 'wrong_amount'
          risk = Math.abs(cents(amount) - cents(orders[0].amount))
        } else if (orders[0].created > deadline) {
          expected = 'synchronization_delay'
        }
        assert.equal(result.outcome, expected, name + ' at ' + limit)
        assert.equal(cents(result.risk), risk)
        sum += risk
        reviewed++
      })
      assert.equal(cents(total), sum)
      assert.equal(violations, rows.filter(r => !['pending', 'healthy_match'].includes(r.outcome)).length)
    }
  }
  assert.equal(reviewed, 198)
})

test('Both languages use the same local records and offer a seven-row static reference', () => {
  for (const lang of ['ru', 'en']) {
    const html = deadlines(lang)
    const file = (lang === 'ru' ? 'ru/' : '') + 'syncguard/deadlines/index.html'
    assert.equal(read('../docs/' + file), html)
    assert.ok(html.includes('rel="canonical" href="' + deadlinesUrl(lang) + '"'))
    assert.ok(render(lang, 'syncguard').includes(deadlinesUrl(lang)))
    assert.ok(read(lang === 'en' ? '../README.md' : '../README.ru.md').includes(deadlinesUrl(lang)))
    assert.equal(html.match(/<option value=/g).length, 7)
    assert.equal(html.match(/<tr><th scope="row">[^<]/g).length, 7)
    assert.doesNotMatch(html, /<script[^>]+src="https?:/)
    const json = html.match(/<script type="application\/json" id="observations">(.+)<\/script>/)[1]
    assert.deepEqual(JSON.parse(json), data)
    const image = readFileSync(new URL('../docs/assets/deadlines-' + lang + '.png', import.meta.url))
    assert.equal(image.toString('ascii', 1, 4), 'PNG')
    assert.deepEqual([image.readUInt32BE(16), image.readUInt32BE(20)], [1200, 630])
  }
})
