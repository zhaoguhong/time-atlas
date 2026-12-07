import { useEffect, type RefObject } from 'react'

export function useSearchShortcut(container: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    function focus(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.shiftKey) return
      const target = event.target
      if (!(target instanceof HTMLElement) || target.closest('dialog,[role="dialog"],[inert]'))
        return
      const command = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k'
      const slash = event.key === '/' && !event.metaKey && !event.ctrlKey
      if (
        !command &&
        (!slash || target.isContentEditable || target.closest('input,textarea,select'))
      )
        return
      if (document.querySelector('dialog[open],[role="dialog"][aria-modal="true"]')) return
      const input = container.current?.querySelector('input')
      if (!input?.getClientRects().length) return
      event.preventDefault()
      input.focus()
    }
    window.addEventListener('keydown', focus)
    return () => window.removeEventListener('keydown', focus)
  }, [container, enabled])
}
