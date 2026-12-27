export const holds: Record<number, [title: string, contents: string]> = {
  2: ['铁条坯件', '铁条沿同一方向竖排，集中在这一舱中间。'],
  3: ['陶罐与铁条', '中间放陶罐。铁条坯件横排在罐子两侧，离船舷还有一段距离。'],
  4: ['瓷器与铁条', '装货的人在舱里又分出前后两块地方。靠船首放瓷器，靠船尾横放铁条。'],
  5: ['铁条和小铁锅', '舱中两侧主要是铁条坯件，还夹着一些小铁锅。'],
  6: ['主桅旁的铁锅', '以主桅为界，一侧横排着铁锅，另一侧是铁条坯件。'],
  7: ['成捆的铁条', '两侧都是码得齐整的铁条。就林唐欧所记的几舱而言，这里铁条最多，占地也最大。'],
  8: ['贴着船舷的铁条', '这一舱记录的铁条少，只在靠一侧船舷的地方发现了一些。'],
  11: ['铁条上方的银铤', '舱中间堆放铁条，旁边有薄木板固定。出水时，许多银铤凝结在铁条上面。'],
  12: ['铁锅和少量铁条', '铁锅和铁条集中在舱中间以及一侧。回到第六舱，比较那里的铁锅怎样排放。'],
}

// The excavation grid labels transverse compartments C1–C15. The separate
// illustration of the stern describes the hull, without assigning numbers.
export const holdName = (n: number) => '第' + n + '舱'
export const sternNames = { port: '左艉尖舱', starboard: '右艉尖舱' }
export type SternSide = keyof typeof sternNames
export function sternSide(value: string | null) {
  return value === 'port' || value === 'starboard' ? value : null
}

export function describeHold(n: number) {
  return (
    holds[n] ?? [
      n === 1 ? '船首残损' : '没有在图中复原',
      '这张图主要依据林唐欧对铁器位置的记述。这一舱的放置细节在所引文字中不足，留白不表示原来没有货物。',
    ]
  )
}
export const layers = [
  ['上部的海泥', '船体上方的海泥里还有渔网、锚链和网坠。后来到这片海捕鱼的人也会留下东西。'],
  [
    '受过扰动的堆积',
    '淤泥还很松软时，重物可能向下穿入。即使一个网坠和瓷片在同一深度，它们也可能相隔多年才落到海底。',
  ],
  [
    '船舱里的器物',
    '有些碗成摞地套在一起，还有陶罐夹在两束铁条之间。与一件散落的石器相比，这些关联能帮助判断货物原先怎样装放。',
  ],
]
