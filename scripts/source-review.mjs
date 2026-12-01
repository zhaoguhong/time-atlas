// These signals describe the saved response. Only reading the cited passage can support a claim.
export function snapshotWarnings(url, raw, extracted) {
  const warnings = []
  if (raw && /\.pdf$/i.test(new URL(url).pathname) && !raw.subarray(0, 1024).includes('%PDF-'))
    warnings.push('expected-pdf')
  const text = extracted?.toString('utf8', 0, 512).trim()
  if (text && /^(Checking your browser\s*[-–]\s*reCAPTCHA|Just a moment\.\.\.$)/i.test(text))
    warnings.push('challenge-page')
  if (text && /^You need to enable JavaScript to run this app\.?$/i.test(text))
    warnings.push('javascript-shell')
  return warnings
}
