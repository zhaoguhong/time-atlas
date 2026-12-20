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

// Key the section by the bytes that were actually read. A refreshed response at
// the same URL may have moved, renamed or added sections since the review.
export function roleTargetsByHash(events, reviews) {
  const reviewed = new Map(
    reviews.filter((r) => r.kind === 'event').map((r) => [r.id + ':' + r.url, r.sha256]),
  )
  const targets = new Map()
  for (const event of events) {
    for (const [person, sources] of Object.entries(event.roleSources ?? {})) {
      for (const { url } of sources) {
        const [original, fragment] = url.split('#')
        const hash = reviewed.get(event.id + ':' + original)
        if (!hash) throw new Error(`Unreviewed source for ${event.id}/${person}: ${original}`)
        if (fragment === undefined) continue
        if (
          !fragment ||
          (/\.pdf$/i.test(new URL(original).pathname) && !/^page=[1-9]\d*$/.test(fragment))
        )
          throw new Error(`Invalid passage for ${event.id}/${person}: ${url}`)
        if (!targets.has(hash)) targets.set(hash, new Set())
        targets.get(hash).add(url)
      }
    }
  }
  return targets
}

export function checkRoleTargets(raw, targets) {
  if (!raw || !targets?.size) return
  let ids
  for (const url of targets) {
    if (/\.pdf$/i.test(new URL(url).pathname)) {
      // File page numbers are reviewed manually, independently of printed folios.
      if (!raw.subarray(0, 1024).includes('%PDF-')) throw new Error('Expected PDF for ' + url)
      continue
    }
    ids ??= new Set(
      Array.from(
        raw.toString('utf8').matchAll(/<[a-z][^>]*?\sid\s*=\s*["']([^"']+)["']/gi),
        (m) => m[1],
      ),
    )
    const anchor = decodeURIComponent(new URL(url).hash.slice(1))
    if (!ids.has(anchor)) throw new Error('Missing section in reviewed snapshot: ' + url)
  }
}
