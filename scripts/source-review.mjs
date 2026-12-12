// These signals describe the saved response. Only reading the cited passage can support a claim.
export function snapshotWarnings(url, raw, extracted) {
  const warnings = []
  if (raw && /\.pdf$/i.test(new URL(url).pathname) && !raw.subarray(0, 1024).includes('%PDF-'))
    warnings.push('expected-pdf')
  const text = extracted?.toString('utf8', 0, 512).trim()
  if (text?.startsWith('Original PDF preserved. ')) warnings.push('pdf-text-unavailable')
  if (text && /^(Checking your browser\s*[-–]\s*reCAPTCHA|Just a moment\.\.\.$)/i.test(text))
    warnings.push('challenge-page')
  if (text && /^You need to enable JavaScript to run this app\.?$/i.test(text))
    warnings.push('javascript-shell')
  return warnings
}

// Count records separately from URLs. A failed fetch says nothing about what
// the source actually contains or whether a reader can open it in a browser.
export function failedSourceSummary(sources, referenceCounts) {
  const hosts = new Map()
  let soleSourceRecords = 0
  for (const source of sources) {
    if (source.status !== 'request-failed') continue
    const host = new URL(source.url).hostname
    const group = hosts.get(host) ?? { host, failedRequests: 0, soleSourceRecords: 0 }
    group.failedRequests++
    for (const { kind, id } of source.references) {
      if (referenceCounts.get(kind + ':' + id) !== 1) continue
      group.soleSourceRecords++
      soleSourceRecords++
    }
    hosts.set(host, group)
  }
  return {
    soleSourceRecords,
    byHost: [...hosts.values()].sort(
      (a, b) =>
        b.soleSourceRecords - a.soleSourceRecords ||
        b.failedRequests - a.failedRequests ||
        a.host.localeCompare(b.host),
    ),
  }
}
