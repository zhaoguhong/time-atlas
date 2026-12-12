import { describe, expect, it } from 'vitest'
import { visibleLocationNote } from './editorial-notes'
import { journeys } from '../data/journeys'
import { silkNetworkRoutes } from '../data/silk-network'
import { canalNetworkRoutes } from '../data/canal-network'
import { teaHorseRoutes, manilaGalleonRoutes } from '../data/tea-and-galleon-routes'
import { topicRoutes } from '../data/topic-routes'
import { searchTracks, trackCollections, trackCountLabel, trackResultScope } from './track-atlas'
import { linksToTracks, trackHrefForPerson, trackHrefForRoute } from './track-links'

describe('track catalogue', () => {
  it('keeps the collection discoverable and deep-links searches for a specific sailing', () => {
    const zheng = searchTracks('郑和')[0].collection
    expect(zheng.id).toBe('zheng-he-voyages')
    expect(trackCountLabel(zheng)).toBe('7 次航行 · 1 条分遣路线')
    expect(zheng.routes.filter((route) => route.portsOnly)).toHaveLength(5)
    expect(searchTracks('郑和第五次下西洋')[0].route?.portsOnly).toBe(true)
    const magellan = searchTracks('麦哲伦')
    expect(magellan[0].route?.id).toBe('first-circumnavigation')
    expect(magellan[0].stop).toBeUndefined()
    expect(magellan[1].stop?.name).toBe('麦哲伦海峡')
    expect(searchTracks('麦加')[0].route?.parentRouteId).toBe('zheng-seventh')
    expect(searchTracks('鄭和下西洋')[0].route).toBeUndefined()
    for (const query of ['郑和第七次下西洋', '郑和下西洋第七次', '第七次下西洋']) {
      expect(searchTracks(query)[0].route?.id).toBe('zheng-seventh')
    }
    for (const query of ['麦哲伦环球', '大航海 麦哲伦', '麦哲伦环游地球']) {
      expect(searchTracks(query)[0].route?.id).toBe('first-circumnavigation')
    }
    expect(searchTracks('蘇東坡', 'people')[0].collection.personId).toBe('sushi')
    expect(searchTracks('蘇東坡', 'voyages')).toEqual([])
  })

  it('filters each matched voyage by its own dates and geographic extent', () => {
    const scope = trackResultScope(searchTracks('哥伦布')[0])
    expect(scope.years).toEqual([1492, 1493])
    expect(scope.regions).not.toContain('南亚')
    expect(trackResultScope(searchTracks('达伽马')[0]).regions).toContain('南亚')
    expect(
      searchTracks('', 'voyages', true)
        .filter((result) => {
          const scope = trackResultScope(result)
          return scope.years[1] >= 1501 && scope.regions.includes('南亚')
        })
        .map(({ route }) => route!.id),
    ).toEqual(['cabral-india'])
  })

  it('returns distinct records for the same place and precise reading addresses', () => {
    for (const query of ['苏轼 黄州', '苏轼黄州']) {
      expect(searchTracks(query).map(({ stop }) => stop?.id)).toEqual([
        'sushi-huangzhou',
        'sushi-red-cliff',
      ])
    }
    expect(searchTracks('敦煌', 'trade').every(({ route, stop }) => route && stop)).toBe(true)
    expect(linksToTracks('event', 'sushi-red-cliff', '/atlas/')[0].href).toBe(
      '/atlas/#person=sushi&journey=sushi&point=sushi-red-cliff',
    )
  })

  it('exposes the existing attested nodes in order and preserves their qualifications and citations', () => {
    for (const { personId, nodes } of journeys) {
      const entry = searchTracks('', 'people').find(
        ({ collection }) => collection.personId === personId,
      )!.collection
      const stops = entry.routes[0].stops
      expect(stops.map((s) => s.id)).toEqual(nodes.map((node) => node.id))
      nodes.forEach((node, i) => {
        const stop = stops[i]
        expect(stop.sources).toEqual(node.sources)
        expect(stop.dateNote).toBe(node.dateNote)
        const note = visibleLocationNote(node.locationNote)
        if (note) expect(stop.text).toContain(note)
      })
      expect(trackHrefForPerson(personId, '/atlas/')).toBe(
        `/atlas/#person=${personId}&journey=${personId}&overview=1`,
      )
    }
  })

  it('connects both Tarim branches and the Indian Ocean relays to the city of Rome', () => {
    const silk = searchTracks('长安到罗马')[0]
    expect(silk.collection.id).toBe('silk-road')
    expect(silk.route).toBeUndefined()
    const paths = new Map(
      silk.collection.routes.map((r) => [r.id, r.stops.map((s) => s.coordinates.join(','))]),
    )
    function changesAt(first: string, second: string) {
      expect(paths.get(first)!.some((stop) => paths.get(second)!.includes(stop))).toBe(true)
    }
    changesAt('silk-north', 'silk-fergana')
    changesAt('silk-fergana', 'silk-sogdiana')
    changesAt('silk-sogdiana', 'silk-parthia')
    changesAt('silk-south', 'silk-bactria')
    changesAt('silk-bactria', 'silk-parthia')
    changesAt('silk-parthia', 'silk-mediterranean')
    changesAt('silk-south-china-sea', 'silk-red-sea')
    changesAt('silk-red-sea', 'silk-mediterranean')
    expect(
      silk.collection.routes.find((r) => r.id === 'silk-mediterranean')!.stops.at(-1)!.name,
    ).toContain('罗马城')
    for (const route of silkNetworkRoutes) {
      expect(route.stops.every((s) => s.sources.length && s.dateLabel)).toBe(true)
      expect(trackResultScope({ collection: silk.collection, route }).years).not.toEqual(
        silk.collection.years,
      )
    }
    expect(searchTracks('郑和首次下西洋')[0].route?.id).toBe('zheng-first')
    expect(trackResultScope(searchTracks('达伽马')[0]).years).toEqual([1497, 1499])
  })

  it('maps each published topic route to its collection under any deployment base', () => {
    for (const route of [
      ...topicRoutes,
      ...silkNetworkRoutes,
      ...canalNetworkRoutes,
      ...teaHorseRoutes,
      ...manilaGalleonRoutes,
    ]) {
      const entry = trackCollections.find((c) => c.routes.includes(route))!
      expect(trackHrefForRoute(route.id, '/atlas/')).toBe(
        `/atlas/tracks/${entry.id}/?route=${route.id}`,
      )
    }
  })
})
