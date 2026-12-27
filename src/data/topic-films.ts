import type { ArticleMedia } from '../types'
import { guanzhongFilm } from './guanzhong-film'
import { regionalFilms } from './topic-films-regional'
import { archiveFilms } from './topic-films-archive'
import { flagshipFilms } from './topic-films-flagship'
import { worldFilms } from './topic-films-world'
import type { TopicFilm } from './topic-film-types'

export const topicFilms: Record<string, TopicFilm> = {
  ...regionalFilms,
  guanzhong: guanzhongFilm,
  ...archiveFilms,
  ...flagshipFilms,
  ...worldFilms,
  'marching-army': {
    title: '翻过秦岭，粮能跟上吗？',
    credit: '山河纪制图 · Mapzen / Tilezen · USGS SRTM · Natural Earth',
    sourceUrl: 'images/topic-films/expedition/sources.html#marching-army',
    shots: [
      {
        label: '从汉中向北',
        caption: '跟着褒水进山，向北翻过秦岭。橙线沿今天的地形示意走向，终点是渭水南岸的五丈原。',
        image: 'images/topic-films/expedition/passage.webp',
        alt: '秦岭地形上，橙色路线从汉中盆地经褒谷口、江口和五里坡向北抵达五丈原。',
        seconds: 9,
        motion: 'still',
        framing: 'contain',
      },
      {
        label: '五里坡的两面',
        caption: '沿褒水上行，地势逐步抬升。过了五里坡，斜水顺另一面山坡往下流。',
        image: 'images/topic-films/expedition/divide.webp',
        alt: '沿褒斜道示意线取样的地形剖面，五里坡附近海拔约一千七百米，向桃川明显降低。',
        seconds: 9,
        motion: 'still',
        framing: 'contain',
      },
      {
        label: '出山以后',
        caption: '到了五丈原，运粮的人仍要往返于谷口和军营。两军在渭水南岸相持了一百多天。',
        image: 'images/topic-films/expedition/camp.webp',
        alt: '斜峪关以北地势趋平，五丈原在渭水南岸，图中标出两地的相对位置。',
        seconds: 8,
        motion: 'still',
        framing: 'contain',
      },
    ],
  },
}

export function hasPlayableMedia(film: TopicFilm) {
  return !!film.video || film.shots.some((shot) => !!shot.clip)
}

export function filmPreview(topicId: string, index: number) {
  return 'images/topic-films/previews/' + topicId + '-' + (index + 1) + '.webp'
}

/** Essays may use an illustration independently of a film or omit the film entirely. */
export const articleCovers: Partial<Record<string, Omit<ArticleMedia, 'afterParagraph'>>> = {
  'tang-turning-point': {
    id: 'tang-turning-point-poster',
    src: 'images/topic-films/regions/plains-cover.webp',
    width: 1280,
    height: 720,
    alt: '黄河与华北平原地势',
    caption: '安史之乱中的北方战场',
    credit: regionalFilms.southward.credit,
    sourceUrl: regionalFilms.southward.sourceUrl,
  },
}
