import { useRef, type ReactNode } from 'react'

const pageSize = 40

/** Search and window filters operate on the full record set before pagination. */
export default function PagedEventList<T extends { id: string }>({
  events,
  firstId,
  onPage,
  renderEvent,
  className,
}: {
  events: T[]
  firstId?: string
  onPage: (id: string) => void
  renderEvent: (event: T) => ReactNode
  className?: string
}) {
  const list = useRef<HTMLDivElement>(null)
  const index = firstId ? events.findIndex((event) => event.id === firstId) : 0
  const start = Math.max(0, Math.floor(index / pageSize) * pageSize)
  const end = Math.min(start + pageSize, events.length)
  const go = (offset: number) => {
    onPage(events[offset].id)
    requestAnimationFrame(() => {
      const first = list.current?.querySelector<HTMLElement>('a,button')
      first?.focus({ preventScroll: true })
      first?.scrollIntoView({ block: 'nearest' })
    })
  }

  return (
    <>
      <div ref={list} className={className}>
        {events.slice(start, end).map(renderEvent)}
      </div>
      {events.length > pageSize && (
        <nav className="pillar-list-pages" aria-label="事件列表分页">
          <button disabled={!start} onClick={() => go(start - pageSize)}>
            上一页
          </button>
          <span aria-live="polite">
            {start + 1}–{end} / {events.length}
          </span>
          <button disabled={end === events.length} onClick={() => go(end)}>
            下一页
          </button>
        </nav>
      )}
    </>
  )
}
