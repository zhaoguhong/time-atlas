export const destinations = [
  ['luoyang', '洛阳'],
  ['changan', '长安'],
] as const
export const methods = [
  ['old', '照旧运送'],
  ['relay', '分仓接运'],
] as const
export const conditions = [
  ['clear', '沿途通行'],
  ['flood', '黄河涨水'],
  ['no-cart-luo', '洛阳缺车'],
  ['no-cart-sanmen', '三门缺车'],
] as const

export type Destination = (typeof destinations)[number][0]
export type Method = (typeof methods)[number][0]
export type Condition = (typeof conditions)[number][0]
export type GrainSelection = { city: Destination; method: Method; condition: Condition }

export function grainSelection(value: string | null): GrainSelection {
  const fields = value?.split('.')
  if (fields?.length === 3) {
    const city = destinations.find(([id]) => id === fields[0])?.[0]
    const method = methods.find(([id]) => id === fields[1])?.[0]
    const condition = conditions.find(([id]) => id === fields[2])?.[0]
    if (city && method && condition) return { city, method, condition }
  }
  return { city: 'luoyang', method: 'old', condition: 'flood' }
}

// Only the reaches relevant to this comparison. Neither list purports to
// enumerate every landing or every method in use during the Tang.
export const grainRoutes = {
  luoyang: ['to-luo'],
  'old-road': ['to-luo', 'overland', 'from-shan', 'wei'],
  relay: ['to-rapids', 'bypass', 'to-shan', 'from-shan', 'wei'],
} as const

export type GrainRoute = keyof typeof grainRoutes
export type GrainLeg = (typeof grainRoutes)[GrainRoute][number]
export type GrainStop = 'mouth' | 'luoyang' | 'sanmen' | null

const roadNotes = {
  luoyang: '到东都含嘉仓就交粮，不走三门。',
  'old-road': '洛阳到陕州，三百里陆运。再上船，沿黄河、渭水西行。',
  relay: '黄河上行，只在三门一带走十八里山路。再上船，从渭口入关中。',
}

/** One delay at a time, with the selected itinerary fixed. A warehouse
 * releases the incoming boat even if the outbound cargo cannot move. */
export function grainDelivery(city: Destination, method: Method, condition: Condition) {
  const relay = method === 'relay'
  const mode: GrainRoute = city === 'luoyang' ? 'luoyang' : relay ? 'relay' : 'old-road'
  const boat = relay
    ? '江南船在河阴卸米，能先回去。'
    : condition === 'flood'
      ? '江南船还载着米，走不开。'
      : '江南船到洛阳卸米，才算交完这一程。'
  const result = (stop: GrainStop, shipment: string, detail: string) => ({
    mode,
    stop,
    shipment,
    boat,
    detail,
  })

  if (condition === 'flood') {
    return relay
      ? result('mouth', '米在河阴仓等船', '水落后，官府另雇船来接。原船少等了，米照样得等。')
      : result('mouth', '米在汴口等水落', '水势太急，船上不了黄河。试试让米在河边等。')
  }
  if (condition === 'no-cart-luo') {
    if (mode === 'old-road')
      return result('luoyang', '米在含嘉仓等车', '车不来，米出不了洛阳。试试沿黄河走到三门再上岸。')
    if (mode === 'relay')
      return result(null, '米到长安', '运往关中的船沿黄河上行，绕过了洛阳的车队。')
  }
  if (condition === 'no-cart-sanmen') {
    if (mode === 'relay')
      return result(
        'sanmen',
        '米在集津仓等车',
        '山路再短也得有车。米还在险滩东边，西边的盐仓接不到。',
      )
    if (mode === 'old-road')
      return result(null, '米到长安', '车队从洛阳直奔陕州，用不到三门接运的车。')
  }
  return result(null, city === 'luoyang' ? '米到洛阳' : '米到长安', roadNotes[mode])
}
