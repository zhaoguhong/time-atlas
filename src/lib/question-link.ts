// A step is part of a reading path only when opened from the directory or from
// another step. Keep ordinary deep links (including fragments) independent.
export function questionLink(href: string, id: string, index: number) {
  const [path, fragment] = href.split('#')
  return (
    path +
    (path.includes('?') ? '&' : '?') +
    'guide=' +
    id +
    '.' +
    (index + 1) +
    (fragment ? '#' + fragment : '')
  )
}
