import { articleVisuals } from '../data/article-media'
import { clockId } from '../data/relocated-readings'
import InquiryActivity from './InquiryActivity'
export default function ClockExperiment() {
  return (
    <>
      <InquiryActivity topicId={clockId} />
      <details className="experiment-objects">
        <summary>看看星盘与航海钟</summary>
        {articleVisuals[clockId].map(({ media }) => (
          <figure key={media.id}>
            <img
              style={{ maxWidth: '100%', height: 'auto' }}
              loading="lazy"
              src={import.meta.env.BASE_URL + media.src}
              alt={media.alt}
              width={media.width}
              height={media.height}
            />
            <figcaption>
              {media.caption} <a href={media.sourceUrl}>{media.credit}</a>
            </figcaption>
          </figure>
        ))}
      </details>
    </>
  )
}
