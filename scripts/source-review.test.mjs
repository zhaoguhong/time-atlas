import assert from 'node:assert/strict'
import test from 'node:test'
import { failedSourceSummary, snapshotWarnings } from './source-review.mjs'

const pdfPage = 'https://example.org/treaty.pdf?download=1'
const article = 'https://example.org/biography'

test('a retained HTML shell is neither the requested PDF nor its text', () => {
  assert.deepEqual(
    snapshotWarnings(
      pdfPage,
      Buffer.from('<html>'),
      Buffer.from('You need to enable JavaScript to run this app.'),
    ),
    ['expected-pdf', 'javascript-shell'],
  )
  assert.deepEqual(
    snapshotWarnings(
      article,
      Buffer.from('<html>'),
      Buffer.from(
        'Checking your browser - reCAPTCHA\nChecking your browser before accessing the page ...',
      ),
    ),
    ['challenge-page'],
  )
})

test('PDF bytes, ordinary article notices, and missing snapshots are distinct', () => {
  assert.deepEqual(snapshotWarnings(pdfPage, Buffer.from('%PDF-1.7\n'), null), [])
  assert.deepEqual(
    snapshotWarnings(
      article,
      Buffer.from('<html>'),
      Buffer.from('Please enable JavaScript for controls.\nThe treaty was signed in Geneva.'),
    ),
    [],
  )
  assert.deepEqual(snapshotWarnings(pdfPage, null, null), [])
  assert.deepEqual(
    snapshotWarnings(
      pdfPage,
      Buffer.from('%PDF-1.7'),
      Buffer.from('Original PDF preserved. PDF extractor returned no text.'),
    ),
    ['pdf-text-unavailable'],
  )
  for (const suffix of ['', ' Web search evidence is retained elsewhere.']) {
    const placeholder = Buffer.from('Original PDF preserved. No local PDF text extractor.' + suffix)
    assert.deepEqual(snapshotWarnings(pdfPage, Buffer.from('%PDF-1.7'), placeholder), [
      'pdf-text-unavailable',
    ])
  }
})

test('separates failing source URLs from records without an alternative citation', () => {
  const ref = { kind: 'person', id: 'a' }
  const second = { kind: 'event', id: 'a' }
  const other = { kind: 'event', id: 'b' }
  const result = failedSourceSummary(
    [
      { url: 'https://one.test/x', status: 'request-failed', references: [ref, second, other] },
      { url: 'https://two.test/y', status: 'request-failed', references: [second] },
      {
        url: 'https://two.test/z',
        status: 'recorded-cache-unavailable',
        references: [{ kind: 'place', id: 'c' }],
      },
    ],
    new Map([
      ['person:a', 1],
      ['event:a', 2],
      ['event:b', 1],
      ['place:c', 1],
    ]),
  )
  assert.deepEqual(result, {
    soleSourceRecords: 2,
    byHost: [
      { host: 'one.test', failedRequests: 1, soleSourceRecords: 2 },
      { host: 'two.test', failedRequests: 1, soleSourceRecords: 0 },
    ],
  })
})
