import type { TopicFilm } from './topic-film-types'

const dir = 'images/topic-films/flagship'

export const flagshipFilms: Record<string, TopicFilm> = {
  'porcelain-world': {
    title: '谁把自己的徽记画上了瓷器？',
    credit: '大都会艺术博物馆开放馆藏（CC0） · 山河纪剪辑',
    sourceUrl: `${dir}/sources.html#porcelain-world`,
    video: `${dir}/porcelain.mp4`,
    shots: [
      {
        label: '壶腹上的王冠',
        caption:
          '约 1520 至 1540 年，景德镇为葡萄牙买家烧制了这把执壶。壶足朝下时，盾牌上的王冠也朝下了。',
        image: `${dir}/porcelain-ewer.webp`,
        alt: '青白色壶腹上，钴蓝色王冠倒悬在盾牌下面，壶身左侧有一处带蓝纹的凸起。',
        seconds: 9,
        motion: 'approach',
      },
      {
        label: '青花盘里的 VOC',
        caption:
          '约 1660 年，日本有田的窑工在盘心画了三个交叠的字母。这批瓷盘专供荷兰东印度公司的官员使用。',
        image: `${dir}/porcelain-company.webp`,
        alt: '日本有田青花盘，盘沿绘分格花纹，中央留出空隙，写有交叠的 VOC 字母。',
        seconds: 9,
        motion: 'approach',
      },
      {
        label: '有图稿可查的纹章',
        caption:
          '1739 至 1743 年间，中国窑场为英国市场烧制了这件彩绘盘。盘心纹章的设计稿至今还在。',
        image: `${dir}/porcelain-arms.webp`,
        alt: '彩绘瓷盘的中央绘着红、金、黑色纹章，盾牌上方有盔饰，两侧饰以枝叶般的卷纹。',
        seconds: 9,
        motion: 'travel',
      },
    ],
  },
  'silk-road': {
    title: '山口以西，商信和丝绸走到了哪里？',
    credit: '祁连山影像 Liuxingy · 山河纪剪辑（CC BY-SA 4.0） · 斯坦因图版、耶鲁大学美术馆藏品',
    sourceUrl: `${dir}/sources.html#silk-road`,
    video: `${dir}/silk-road.mp4`,
    shots: [
      {
        label: '吊达坂远望',
        caption:
          '河西走廊沿着祁连山北侧延伸。2024 年的镜头从肃南吊达坂望去，近处是褐色的山谷，远处的山脊仍覆着雪。',
        image: `${dir}/silk-road-qilian.webp`,
        alt: '祁连山的褐色山岭围出一条曲折谷地，山间有现代道路，远处积雪隐在云下。',
        seconds: 9,
        motion: 'travel',
      },
      {
        label: '留在敦煌以西的信',
        caption:
          '约 313 至 314 年，一位粟特商人写信给撒马尔罕的伙伴，报告洛阳的战乱。后人在敦煌以西的烽燧遗址发现了这封信。',
        image: `${dir}/silk-road-letter.webp`,
        alt: '粟特古信札第二号的黑白图版，左侧是密布横行墨迹的信文，右上方可见外封残片。',
        seconds: 9,
        motion: 'rise',
      },
      {
        label: '河畔出土的丝片',
        caption:
          '这块公元 3 世纪的丝片出土于杜拉欧罗波斯，在今叙利亚的幼发拉底河畔。它经过几个人的手才到这里，已经无从得知。',
        image: `${dir}/silk-road-textile.webp`,
        alt: '浅色衬底上的丝织残片，红色纹带横过布面，破边露出一缕缕细丝。',
        seconds: 9,
        motion: 'approach',
      },
    ],
  },
}
