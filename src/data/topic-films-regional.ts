import type { FilmShot, TopicFilm } from './topic-film-types'

function figure(image: string, label: string, caption: string, alt: string): FilmShot {
  return {
    image: 'images/topic-films/regions/' + image + '.webp',
    label,
    caption,
    alt,
    seconds: 9,
    motion: 'still',
    framing: 'contain',
  }
}
const credit = '山河纪制图 · Mapzen / Tilezen · USGS SRTM · Natural Earth'
export const regionalFilms: Record<string, TopicFilm> = {
  southward: {
    title: '南下统一，船从哪里来？',
    credit: '山河纪制图 · Mapzen / Tilezen · USGS SRTM、GMTED2010 · NOAA ETOPO1 · Natural Earth',
    sourceUrl: 'images/topic-films/regions/sources.html#southward',
    shots: [
      figure(
        'plains-basins',
        '山川之间',
        '从洛阳往东，平地一直铺到海边。往西南，从关中到汉中得先过秦岭。',
        '西部高原和山地、黄河两岸的华北平原与南面的长江沿岸。',
      ),
      figure(
        'plains-east',
        '280年 · 顺水而下',
        '王濬的楼船在蜀地造好。从三峡到建业，长江把晋军送到吴国都城门前。',
        '橙线从三峡一带顺长江向东，经夏口、武昌一带直抵建业。河道为今道。',
      ),
      figure(
        'plains-north',
        '1368年 · 水陆北上',
        '明军一路打到潼关，随后转兵北上。到临清，徐达又让人开路、疏河。',
        '从济宁往西是汴梁和潼关。从临清向北，经直沽、通州就到了大都附近。',
      ),
    ],
  },
  sichuan: {
    title: '三次入蜀，剑门以南',
    credit,
    sourceUrl: 'images/topic-films/regions/sources.html#sichuan',
    shots: [
      figure(
        'sichuan-basin',
        '四川盆地',
        '群山之间，西边有成都平原。东边的长江沿着三峡穿出盆地。',
        '四川盆地地势西北高。成都在西面，重庆在东南，长江东去穿过三峡。',
      ),
      figure(
        'sichuan-detour',
        '263年 · 魏军分进',
        '钟会在剑阁受阻。邓艾从西边进山，绕到江由。守关的兵还在，来人已经走到了关南。',
        '棕色虚线从阴平朝江由，再向南指向涪县。东侧另一支兵停在剑阁。',
      ),
      figure(
        'sichuan-reinforce',
        '930年 · 从遂州回援',
        '后唐军攻进剑门。赵廷隐从遂州带兵北上，赶到剑州，挡住了后唐的援军。',
        '从剑门向南是剑州，绿线从盆地里的遂州向北指向剑州。',
      ),
    ],
  },
  xiangyang: {
    title: '两座城和一条汉水',
    credit,
    sourceUrl: 'images/topic-films/regions/sources.html#xiangyang',
    shots: [
      figure(
        'xiangyang-basin',
        '走到汉水边',
        '南阳盆地往南，两山之间是车马容易通行的地方。横在前面的汉水，到襄阳附近转向东南。',
        '南阳和襄阳都在山间低地，汉水向东流经襄阳，向东南经郢州流向长江。',
      ),
      figure(
        'xiangyang-boats',
        '从上游来',
        '1272年，张顺、张贵率轻船从上游入援。橙线只标来向，郢州还在下游。',
        '襄阳西北是汉水上游，从襄阳继续顺流可到东南方的郢州。',
      ),
      figure(
        'xiangyang-bridge',
        '隔水互援',
        '向北过桥，能从襄阳到樊城。等元军烧掉浮桥，近在对岸的援军也过不来了。',
        '双城关系示意。左边的船沿汉水行进，河中的浮桥连通南岸的襄阳与北岸的樊城。',
      ),
    ],
  },
}
