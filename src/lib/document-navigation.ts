/** A lightweight reader owns one document. Its section anchors stay within it. */
export function followDocumentHistory() {
  const path = location.pathname
  const restore = () => {
    if (location.pathname !== path) location.reload()
  }
  window.addEventListener('popstate', restore)
  return () => window.removeEventListener('popstate', restore)
}
