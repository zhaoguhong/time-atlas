import type { HistoryEvent } from '../types'

export const cityGuides: Record<
  string,
  { title: string; stops: { eventId: string; title: string; text: string }[] }
> = {
  kaifeng: {
    title: '从画中汴京到记忆里的故都',
    stops: [
      {
        eventId: 'early-plus-qingming-scroll',
        title: '沿河进城',
        text: '顺着《清明上河图》的河道往城里看，船运来的货物在岸边卸下，桥上桥下聚着店铺和行人。张择端把水运和街市画进同一卷，今天仍能从中辨认一座大城怎样做生意。',
      },
      {
        eventId: 'jingkang',
        title: '都城陷落',
        text: '画卷留下了北宋末年的城市景象。到靖康二年，金军将徽、钦二帝掳往北方，北宋覆亡。离开汴京的人把各自熟悉的街巷带进了回忆。',
      },
      {
        eventId: 'early-plus-menghua-record',
        title: '在江南回望东京',
        text: '南渡后，孟元老把旧京的街巷、吃食和节日写进《东京梦华录》。回头再看画上的桥市，除了辨认船和铺面，也可以问一句，当年住在这里的人记住了什么？',
      },
    ],
  },
}

export function cityStopMapUrl(base: string, event: HistoryEvent, coordinates: [number, number]) {
  const [lng, lat] = coordinates
  return (
    base +
    '#' +
    new URLSearchParams({ year: String(event.year), lng: String(lng), lat: String(lat), zoom: '6' })
  )
}
