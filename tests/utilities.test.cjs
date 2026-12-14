const assert = require('node:assert/strict')
const { after, before, test } = require('node:test')

let server
let highlightText
let formatDate

before(async () => {
  const { createServer } = await import('vite')
  server = await createServer({ server: { middlewareMode: true } })
  ;({ highlightText } = await server.ssrLoadModule('/src/utils/highlightText.js'))
  ;({ formatDate } = await server.ssrLoadModule('/src/utils/useFilter.js'))
})

after(async () => {
  await server?.close()
})

test('highlightText escapes HTML while preserving highlighted matches', () => {
  assert.equal(
    highlightText('<script>alert(1)</script>', 'script'),
    '&lt;<span class="highlight">script</span>&gt;alert(1)&lt;/<span class="highlight">script</span>&gt;',
  )
})

test('highlightText treats the search term as literal text', () => {
  assert.equal(
    highlightText('a.b aXb', 'a.b'),
    '<span class="highlight">a.b</span> aXb',
  )
})

test('formatDate supports the default and custom formats and handles invalid dates', () => {
  const timestamp = new Date(2024, 0, 2, 3, 4, 5).getTime()
  assert.equal(formatDate(timestamp), '2024/01/02')
  assert.equal(formatDate(timestamp, 'yyyy-MM-dd hh:mm:ss'), '2024-01-02 03:04:05')
  assert.equal(formatDate(Number.NaN), '')
})
