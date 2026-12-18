import { Compass, X } from 'lucide-react'
import { useState } from 'react'

const storageKey = 'time-atlas:reading-hint'

export default function ReadingHint({ base }: { base: string }) {
  const [hidden, setHidden] = useState(() => {
    try {
      return localStorage.getItem(storageKey) === 'hidden'
    } catch {
      return false
    }
  })
  if (hidden) return null
  return (
    <div className="home-hint">
      <a href={base + 'directory/#questions'}>
        <Compass size={17} aria-hidden="true" />
        从哪里读起
      </a>
      <button
        aria-label="不再显示探索提示"
        title="关闭后仍可从更多操作打开"
        onClick={() => {
          setHidden(true)
          try {
            localStorage.setItem(storageKey, 'hidden')
          } catch {
            // Still dismiss the hint when persistence is disabled.
          }
        }}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
