import assert from 'node:assert/strict'
import test from 'node:test'
import { snapshotWarnings } from './source-review.mjs'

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
})
