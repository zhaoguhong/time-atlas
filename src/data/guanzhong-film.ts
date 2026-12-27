import type { TopicFilm } from './topic-film-types'

export const guanzhongFilm: TopicFilm = {
  title: '从汴口到两京',
  credit: '山河纪制图 · Mapzen / Tilezen · USGS SRTM、GMTED2010 · NOAA ETOPO1 · Natural Earth',
  sourceUrl: 'images/topic-films/regions/sources.html#guanzhong',
  shots: [
    {
      label: '运往洛阳',
      caption: '江南米运到汴口，转上黄河，再入洛水。送往东都的粮，到洛阳含嘉仓就能交了。',
      image: 'images/topic-films/regions/guanzhong-luoyang.webp',
      alt: '汴口在洛阳以东，粮船向西进入洛水，在三门险滩以东的洛阳交粮。',
      seconds: 9,
      motion: 'still',
      framing: 'contain',
    },
    {
      label: '上岸换车',
      caption: '送往长安，旧法要在洛阳装车，往西走三百里到陕州。粮到了陕州，离长安还有一段水路。',
      image: 'images/topic-films/regions/guanzhong-old-road.webp',
      alt: '橙色虚线从洛阳向西到陕州，绕过三门险滩。陕州再往西，沿黄河、渭水入关中。',
      seconds: 9,
      motion: 'still',
      framing: 'contain',
    },
    {
      label: '绕过三门',
      caption: '裴耀卿让船沿黄河继续西上。到三门东边卸船，改走十八里山路，西边另有船接。',
      image: 'images/topic-films/regions/guanzhong-relay.webp',
      alt: '运粮线从河阴沿黄河上溯，在三门一带有一小段陆运。经渭口再转向长安。',
      seconds: 9,
      motion: 'still',
      framing: 'contain',
    },
  ],
}
