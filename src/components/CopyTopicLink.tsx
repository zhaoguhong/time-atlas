import { useState } from 'react'
import { Check, Share2 } from 'lucide-react'

export function CopyTopicLink({
  url,
  label,
  subject,
  title,
}: {
  url: string
  label: string
  subject: string
  title?: string
}) {
  const [status, setStatus] = useState<'ready' | 'copied' | 'manual'>('ready')
  async function share() {
    try {
      await navigator.clipboard.writeText(url)
      setStatus('copied')
    } catch {
      setStatus('manual')
    }
  }
  return (
    <>
      <button
        type="button"
        onClick={share}
        aria-label={label}
        title={title ?? '复制' + subject + '链接'}
      >
        {status === 'copied' ? (
          <Check size={15} aria-hidden="true" />
        ) : (
          <Share2 size={15} aria-hidden="true" />
        )}
        <span aria-live="polite">{status === 'copied' ? subject + '链接已复制' : label}</span>
      </button>
      {status === 'manual' && (
        <input
          autoFocus
          aria-label={'复制' + subject + '链接'}
          value={url}
          readOnly
          onFocus={(e) => e.currentTarget.select()}
          onClick={(e) => e.currentTarget.select()}
        />
      )}
    </>
  )
}
