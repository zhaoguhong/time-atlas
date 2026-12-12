export default function TrackReadingLinks({
  label,
  links,
}: {
  label: string
  links: { href: string; label: string }[]
}) {
  if (!links.length) return null
  return (
    <nav className="track-reading-links" aria-label={label}>
      <strong>{label}</strong>
      <ul>
        {links.map(({ href, label }) => (
          <li key={href}>
            <a href={href}>{label}</a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
