import { CopyTopicLink } from './CopyTopicLink'
import { seriesPath, type TopicSeries } from '../data/topic-highlights'

export function TopicSeriesGuide({ series, image }: { series: TopicSeries; image?: string }) {
  const url = new URL(import.meta.env.BASE_URL + seriesPath(series), location.origin).href
  return (
    <section className="topic-pair-guide" aria-label={series.name}>
      {image && <img alt="" src={import.meta.env.BASE_URL + image} />}
      <div>
        <h2>{series.name}</h2>
        <p>{series.guide}</p>
        <CopyTopicLink label="分享系列" subject="系列" title="复制完整系列链接" url={url} />
      </div>
    </section>
  )
}
