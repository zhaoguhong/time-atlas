import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Scan, X, ZoomIn } from 'lucide-react'
import { useImageSwipe } from '../hooks/use-image-swipe'

export default function TopicImageDialog({
  src,
  fallback,
  dimensions,
  alt,
  onClose,
  children,
  navigation,
  onStep,
}: {
  src: string
  fallback: string
  dimensions?: { width: number; height: number }
  alt: string
  onClose: () => void
  children: ReactNode
  navigation?: ReactNode
  onStep?: (delta: number) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const [zoomed, setZoomed] = useState(false)
  const swipe = useImageSwipe(zoomed ? undefined : onStep)
  useLayoutEffect(() => {
    dialog.current?.showModal()
  }, [])
  useLayoutEffect(() => {
    setZoomed(false)
  }, [src])
  function inspect(x = 0.5, y = 0.5) {
    setZoomed(!zoomed)
    if (!zoomed)
      requestAnimationFrame(() => {
        const node = canvas.current
        const picture = node?.querySelector('img')
        if (!node || !picture) return
        node.scrollTo(
          x * picture.clientWidth - node.clientWidth / 2,
          y * picture.clientHeight - node.clientHeight / 2,
        )
      })
  }
  return (
    <dialog
      ref={dialog}
      className="topic-image-dialog"
      aria-label={'图片详情：' + alt}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current.close()
      }}
    >
      <div className="topic-image-dialog-toolbar">
        {navigation}
        <button
          type="button"
          className="topic-image-size"
          aria-pressed={zoomed}
          onClick={() => inspect()}
        >
          {zoomed ? <Scan size={16} /> : <ZoomIn size={16} />}
          {zoomed ? '适应窗口' : '查看原尺寸'}
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label="关闭图片，返回文章"
          onClick={() => dialog.current?.close()}
        >
          <X size={20} />
        </button>
      </div>
      <div
        className="topic-image-canvas"
        ref={canvas}
        role="region"
        aria-label="图片细节"
        tabIndex={0}
        data-zoomed={zoomed}
        onKeyDown={(event) => {
          if (zoomed && (event.key === 'ArrowLeft' || event.key === 'ArrowRight'))
            event.stopPropagation()
        }}
        {...swipe}
      >
        <button
          type="button"
          className="topic-inspect-image"
          aria-label={zoomed ? '缩回整张图片' : '放大画面细部'}
          onClick={(event) => {
            const image = event.currentTarget.querySelector('img')
            if (!event.detail || !image?.naturalWidth || zoomed) return inspect()
            // In a full-screen viewer the fitted photo may have empty margins.
            const box = image.getBoundingClientRect()
            const scale = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight)
            inspect(
              0.5 + (event.clientX - box.left - box.width / 2) / (image.naturalWidth * scale),
              0.5 + (event.clientY - box.top - box.height / 2) / (image.naturalHeight * scale),
            )
          }}
        >
          <img
            key={src}
            src={src}
            alt={alt}
            width={dimensions?.width}
            height={dimensions?.height}
            draggable={false}
            onError={(event) => {
              const img = event.currentTarget
              if (img.getAttribute('src') !== fallback) img.src = fallback
            }}
          />
        </button>
      </div>
      <div key={src} className="topic-image-dialog-caption">
        {children}
      </div>
    </dialog>
  )
}
