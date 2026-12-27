import { useRef, useState, type ReactNode } from 'react'
import { Plus, Minus, Scan } from 'lucide-react'
import { siteBase } from '../lib/article-url'
import { useViewport } from './StoryMap'

export function Photo({
  image,
  alt,
  caption,
  credit,
  contain = false,
}: {
  image: string
  alt: string
  caption: string
  credit: ReactNode
  contain?: boolean
}) {
  const { ref, width, height } = useViewport<HTMLElement>()
  const { ref: byline, height: captionHeight } = useViewport<HTMLElement>()
  const [ratio, measure] = useState(16 / 9)
  const [failed, fail] = useState(false)
  const [zoom, change] = useState(1)
  const [whole, fit] = useState(contain)
  const [offset, pan] = useState({ x: 0, y: 0 })
  const start = useRef<{ x: number; y: number } | null>(null)
  // Size the full image before clipping it to the viewport. Scaling a cropped
  // object-fit:cover box would leave the edges of a scroll or document inaccessible.
  const margin = height < 420 ? 49 : 62
  const zoomed = zoom > 1
  const inset = whole || zoomed ? 10 : 0
  const frameWidth = Math.max(1, width - (whole || zoomed ? margin + inset : 0))
  const frameHeight = Math.max(1, height - (whole || zoomed ? captionHeight + inset : 0))
  const w =
    (whole ? Math.min(frameWidth, frameHeight * ratio) : Math.max(width, height * ratio)) * zoom
  const h = w / ratio
  const bound = (n: number, size: number) => Math.max(-size / 2, Math.min(size / 2, n))
  const dx = Math.max(0, w - frameWidth)
  const dy = Math.max(0, h - frameHeight)
  const x = bound(offset.x, dx)
  const y = bound(offset.y, dy)
  function move(x: number, y: number) {
    pan({ x: bound(x, dx), y: bound(y, dy) })
  }
  function resize(level: number, showAll = whole) {
    fit(showAll)
    change(level)
    pan({ x: 0, y: 0 })
  }
  return (
    <figure
      className="story-photo"
      ref={ref}
      tabIndex={zoomed && !failed ? 0 : undefined}
      aria-description={zoomed ? '拖动图片或使用方向键移动' : undefined}
      onKeyDown={(e) => {
        if (
          !zoomed ||
          e.target !== e.currentTarget ||
          !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)
        )
          return
        e.preventDefault()
        move(
          x + (e.key === 'ArrowLeft' ? 52 : e.key === 'ArrowRight' ? -52 : 0),
          y + (e.key === 'ArrowUp' ? 52 : e.key === 'ArrowDown' ? -52 : 0),
        )
      }}
    >
      {failed ? (
        <div className="photo-error">
          <p>{alt}</p>
          <button onClick={() => fail(false)}>重新载入图片</button>
        </div>
      ) : (
        <>
          <img
            src={siteBase + 'images/topic-films/' + image}
            alt={alt}
            draggable={false}
            onLoad={({ currentTarget }) =>
              measure(currentTarget.naturalWidth / currentTarget.naturalHeight)
            }
            onError={() => fail(true)}
            data-drag={zoomed ? 'on' : undefined}
            style={{
              width: w,
              height: h,
              left: inset + (frameWidth - w) / 2,
              top: inset + (frameHeight - h) / 2,
              transform: 'translate(' + x + 'px,' + y + 'px)',
            }}
            onPointerDown={(e) => {
              if (!zoomed || !e.isPrimary) return
              start.current = { x: e.clientX - x, y: e.clientY - y }
              e.currentTarget.setPointerCapture(e.pointerId)
            }}
            onLostPointerCapture={() => {
              start.current = null
            }}
            onPointerMove={(e) => {
              if (!start.current || !e.isPrimary) return
              move(e.clientX - start.current.x, e.clientY - start.current.y)
            }}
          />
          <div className="stage-tools">
            <button aria-label="放大细节" onClick={() => resize(zoom + 0.5)} disabled={zoom >= 3}>
              <Plus />
            </button>
            <button aria-label="缩小细节" onClick={() => resize(zoom - 0.5)} disabled={!zoomed}>
              <Minus />
            </button>
            <button
              aria-label="复位图片"
              onClick={() => resize(1, contain)}
              disabled={!zoomed && whole === contain}
            >
              <Scan />
            </button>
          </div>
        </>
      )}
      <figcaption className="stage-caption" ref={byline}>
        <div className="photo-title">
          <b>{caption}</b>
          {!failed && !contain && (
            <button className="photo-fit" onClick={() => resize(1, !whole || zoomed)}>
              {whole && !zoomed ? '铺满画面' : '看全图'}
            </button>
          )}
        </div>
        {credit}
      </figcaption>
    </figure>
  )
}
