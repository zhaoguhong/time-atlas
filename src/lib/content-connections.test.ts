import { describe, expect, it } from 'vitest'
import { eventById, personById } from '../data/content'
import {
  connectedReadings,
  explicitEventPlaces,
  personEventConnections,
} from '../data/content-connections'
import { matchesEventCategory } from './event-categories'
import { eventAtPlace, filterExploration, placeById } from './exploration'
import { relatedReading } from './time-pillar'

describe('curated reading connections', () => {
  it('keeps advisers, the vanguard and the commander distinct at Guandu', () => {
    const battle = eventById.get('guandu')!
    expect(battle.year).toBe(200)
    for (const [id, name, courtesy, role] of [
      ['q1275315', '荀彧', '文若', '后方'],
      ['q1325053', '荀攸', '公达', '留守大营'],
      ['q559700', '贾诩', '文和', '支持许攸'],
    ]) {
      expect(personById.get(id)).toMatchObject({ name, courtesy })
      expect(battle.people.filter((p) => p === id)).toHaveLength(1)
      expect(battle.peopleNotes?.[id]).toContain(role)
    }
    expect(battle.peopleNotes?.q222797).toContain('白马')
    expect(battle.peopleNotes?.caocao).toContain('亲自')
    expect(battle.sources.map((s) => s.url.split('/').at(-1))).toEqual(
      expect.arrayContaining(['卷01', '卷10', '卷17', '卷36']),
    )
    expect(eventById.get('xuchang')?.peopleNotes?.q1275315).toContain('迎奉')
    expect(eventById.get('gobekli-tepe')).toMatchObject({ people: [], year: -9600, endYear: -8200 })
  })

  it('keeps namesakes, campaign references and disputed accounts separate', () => {
    const south = eventById.get('early-plus-zhuge-south')!
    const retreat = eventById.get('yanzhou-guan')!
    expect(personById.get('ma-zhong-shu')).toMatchObject({ courtesy: '德信', death: 249 })
    expect(personById.get('ma-zhong-wu')).toMatchObject({ birth: null, death: null })
    expect(retreat.peopleNotes?.['ma-zhong-wu']).toContain('章乡')
    expect(retreat.people).not.toContain('ma-zhong-shu')
    expect(south.peopleNotes?.['ma-zhong-shu']).toContain('牂牁')
    expect(south.people).not.toContain('ma-zhong-wu')
    expect(south.location).toContain('曲靖')
    expect(south.locationNote).toContain('郡治')
    expect(south.peopleNotes?.['ma-su']).toContain('送行')
    expect(eventById.get('guandu')?.narrative?.note).toContain('归降')
    expect(eventById.get('northern-expedition')?.narrative?.note).toMatch(/戮谡.*下狱物故/)
    const hefei = eventById.get('hefei-xiaoyao')!
    expect(hefei.peopleNotes?.caocao).toContain('远在外地')
    expect(hefei.peopleNotes?.['ling-tong']).toContain('护送')
    expect(hefei.peopleNotes?.['gan-ning']).toContain('张弓')
  })

  it('links a founder and an author without assigning later staff to the first meeting', () => {
    const meeting = eventById.get('exp-em-royal-society')!
    expect(meeting.people).toContain('exp-em-boyle')
    expect(meeting.people).not.toContain('exp-em-hooke')
    expect(eventById.get('depth-boyle-chymist')?.peopleNotes?.['exp-em-boyle']).toContain('作者')
    expect(eventById.get('world-ashoka')?.peopleNotes?.['region-person-ashoka']).toContain('诏文')
    expect(eventById.get('odo-imprisoned')?.dateNote).toContain('1083')
    expect(eventById.get('durham-walcher')?.peopleNotes?.['odo-bayeux']).toContain('镇压')
    expect(personById.get('walcher-durham')?.birth).toBeNull()
  })

  it('distinguishes the two co-rulers and retains the conflicting dating in Đại Việt', () => {
    const counts = eventById.get('gualba-count')!
    expect(counts.peopleNotes?.['ramon-berenguer-ii']).toContain('遇害的伯爵')
    expect(counts.peopleNotes?.['berenguer-ramon-ii']).toContain('指控')
    expect(personById.get('ramon-berenguer-ii')?.death).toBe(1082)
    expect(personById.get('berenguer-ramon-ii')?.death).toBeNull()
    const marriage = eventById.get('vi-long-marriage')!
    expect(marriage.dateNote).toContain('1083')
    expect(marriage.locationNote).toContain('行程未定')
    expect(personById.get('kham-thanh')).toMatchObject({ birth: null, death: null })
  })

  it('retains the roles, dates and locations of the reviewed historical records', () => {
    expect(eventById.get('early-plus-wen-remove-punishment')?.people).toEqual(
      expect.arrayContaining(['early-plus-person-chunyu-yi', 'early-plus-person-tiying']),
    )
    expect(eventById.get('xuanwu')?.peopleNotes?.q1285831).toContain('秦叔宝')
    expect(eventById.get('dayan-calendar')?.peopleNotes?.q710705).toContain('去世')
    expect(eventById.get('vietnam-war')?.dateNote).toContain('1954')
    expect(eventById.get('world-hunminjeongeum')?.peopleNotes?.['region-person-sejong']).toContain(
      '集贤殿',
    )
    for (const [city, event] of [
      ['dali', 'mongols-enter-dali'],
      ['ningbo', 'mingzhou-seat-sanjiangkou'],
      ['quito', 'quito-colonial-city'],
      ['lahore', 'lahore-shalamar-gardens'],
      ['dongsha', 'south-china-sea-names'],
      ['huangyan', 'south-china-sea-names'],
      ['diaoyu', 'chen-kan-ryukyu-voyage'],
    ]) {
      expect(eventAtPlace(eventById.get(event)!, placeById.get(city)!)).toBe(true)
    }
  })

  it('links authors and translators to their works without confusing the two Lu Xuns', () => {
    for (const [eventId, personId] of [
      ['category-kumarajiva', 'q335293'],
      ['modern-luxun-diary', 'luxun-writer'],
      ['depth-peony-pavilion', 'q945333'],
      ['depth-sun-simiao-qianjin', 'q981193'],
    ]) {
      expect(eventById.get(eventId)?.people).toContain(personId)
      expect(eventById.get(eventId)?.peopleNotes?.[personId]).toBeTruthy()
    }
    expect(eventById.get('modern-luxun-diary')?.people).not.toContain('luxun')
    expect(eventById.get('chibi')?.peopleNotes?.q559744).toContain('联盟')
    expect(eventById.get('guandu')?.peopleNotes?.q1275315).toContain('后方')
  })

  it('rejects stale editorial IDs and preserves separately curated relationships', () => {
    for (const [eventId, relations] of Object.entries(personEventConnections)) {
      expect(eventById.has(eventId), eventId).toBe(true)
      for (const id of Object.keys(relations)) {
        expect(personById.has(id), id).toBe(true)
        expect(eventById.get(eventId)?.people).toContain(id)
      }
    }
    for (const [first, second] of connectedReadings) {
      expect(eventById.has(first), first).toBe(true)
      expect(eventById.has(second), second).toBe(true)
      expect(eventById.get(first)?.relatedEvents?.some((relation) => relation.id === second)).toBe(
        true,
      )
      expect(eventById.get(second)?.relatedEvents?.some((relation) => relation.id === first)).toBe(
        true,
      )
    }
    expect(
      eventById
        .get('world-abbasid')
        ?.relatedEvents?.some((relation) => relation.id === 'world-baghdad'),
    ).toBe(true)
    const record = eventById.get('category-kumarajiva')!
    const next = relatedReading(record, [...eventById.values()]).find(
      (relation) => relation.event.id === 'xuanzang-return',
    )
    expect(next?.note).toContain('不把两位译者写成直接师承')
  })

  it('uses explicit multi-city links and intentional exclusions ahead of location text', () => {
    for (const [eventId, ids] of Object.entries(explicitEventPlaces)) {
      expect(eventById.has(eventId), eventId).toBe(true)
      for (const id of ids) expect(placeById.has(id), id).toBe(true)
    }
    const rome = placeById.get('rome')!
    const paris = placeById.get('paris')!
    const aquinas = eventById.get('phil-aquinas-summa')!
    expect(eventAtPlace(aquinas, rome)).toBe(true)
    expect(eventAtPlace(aquinas, paris)).toBe(true)
    expect(eventAtPlace(eventById.get('modern-marcus-meditations')!, rome)).toBe(false)
    expect(eventAtPlace(eventById.get('world-milan')!, rome)).toBe(false)
    expect(eventAtPlace(eventById.get('world-abbasid')!, placeById.get('baghdad')!)).toBe(false)
    expect(filterExploration([aquinas], { place: 'paris', range: null, bounds: null })).toEqual([
      aquinas,
    ])
    const explicit = { ...aquinas, location: '巴黎', placeIds: [] }
    expect(eventAtPlace(explicit, paris)).toBe(false)
    const legacy = { ...aquinas, location: '巴黎', placeIds: undefined }
    expect(eventAtPlace(legacy, paris)).toBe(true)
  })

  it('makes existing Ming and Qing construction readable under engineering', () => {
    for (const id of ['beijing-capital', 'qijiguang-jizhen', 'fuzhou-shipyard'])
      expect(matchesEventCategory(eventById.get(id)!, '工程建筑'), id).toBe(true)
  })
})
