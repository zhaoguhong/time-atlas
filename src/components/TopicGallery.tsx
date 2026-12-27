import { useState } from 'react'
import { ChevronLeft, ChevronRight, Expand, Images } from 'lucide-react'
import { filmPreview, topicFilms } from '../data/topic-films'
import { useImageSwipe } from '../hooks/use-image-swipe'
import TopicImageDialog from './TopicImageDialog'
import '../topic-gallery.css'

const asset = (path: string) => import.meta.env.BASE_URL + path

export default function TopicGallery({ topicId }: { topicId: string }) {
  const { shots, title, credit, sourceUrl } = topicFilms[topicId]
  const [index, setIndex] = useState(0)
  const [opener, setOpener] = useState<HTMLButtonElement | null>(null)
  const shot = shots[index]
  const src = asset(shot.image)
  const small = asset(filmPreview(topicId, index))
  function step(delta: number) {
    setIndex((i) => (i + delta + shots.length) % shots.length)
  }
  const swipe = useImageSwipe(step)
  const navigation = (
    <div className="gallery-nav">
      <button type="button" aria-label="上一张" onClick={() => step(-1)}>
        <ChevronLeft size={20} />
      </button>
      <span aria-label={`第 ${index + 1} 张，共 ${shots.length} 张`}>
        {index + 1} / {shots.length}
      </span>
      <button type="button" aria-label="下一张" onClick={() => step(1)}>
        <ChevronRight size={20} />
      </button>
    </div>
  )
  const label = (
    <>
      <strong>{shot.label}</strong>
      {shot.material && <small>{shot.material}</small>}
    </>
  )
  return (
    <figure
      id="topic-film"
      className="topic-gallery"
      tabIndex={-1}
      aria-label={'专题图集：' + title}
      data-article-block="film"
      data-shot={index}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        event.stopPropagation()
        step(event.key === 'ArrowRight' ? 1 : -1)
      }}
    >
      <div className="gallery-heading">
        <span>
          <Images size={16} aria-hidden="true" />
          专题图集
        </span>
        {navigation}
        <button
          type="button"
          className="gallery-expand"
          aria-label="放大图集"
          aria-haspopup="dialog"
          onClick={(event) => setOpener(event.currentTarget)}
        >
          <Expand size={17} aria-hidden="true" />
        </button>
      </div>
      <h2>{title}</h2>
      <button
        type="button"
        className="gallery-preview"
        aria-label={'放大查看图片：' + shot.alt}
        aria-haspopup="dialog"
        onClick={(event) => setOpener(event.currentTarget)}
        {...swipe}
      >
        <img
          className="gallery-image"
          key={src}
          src={src}
          width={1280}
          height={720}
          loading="lazy"
          alt={shot.alt}
          draggable={false}
          onError={(event) => {
            const img = event.currentTarget
            if (img.getAttribute('src') !== small) img.src = small
          }}
        />
      </button>
      <div className="gallery-caption" aria-live="polite" aria-atomic="true">
        {label}
        <p>{shot.caption}</p>
      </div>
      <div className="gallery-thumbnails" role="group" aria-label="选择图片">
        {shots.map((item, i) => (
          <button
            key={item.image}
            type="button"
            aria-pressed={i === index}
            aria-label={'查看图片：' + item.label}
            onClick={() => setIndex(i)}
          >
            <img
              src={asset(filmPreview(topicId, i))}
              alt=""
              width={480}
              height={270}
              loading="lazy"
            />
            <span>{item.label}</span>
          </button>
        ))}
      </div>
      <figcaption className="gallery-credit">
        图像来源 ·{' '}
        {sourceUrl ? (
          <a
            href={/^https?:/.test(sourceUrl) ? sourceUrl : asset(sourceUrl)}
            target="_blank"
            rel="noreferrer"
          >
            {credit} ↗
          </a>
        ) : (
          credit
        )}
      </figcaption>
      {opener && (
        <TopicImageDialog
          src={src}
          fallback={small}
          alt={shot.alt}
          navigation={navigation}
          onStep={step}
          onClose={() => {
            setOpener(null)
            opener.focus({ preventScroll: true })
          }}
        >
          <span aria-live="polite">
            {label} · {shot.caption}
          </span>
        </TopicImageDialog>
      )}
    </figure>
  )
}
