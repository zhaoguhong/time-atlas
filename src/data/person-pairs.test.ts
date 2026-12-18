import { describe, expect, it } from 'vitest'
import { events, people } from './catalog'
import { pairedReading, personPairs } from './person-pairs'

describe('paired reading', () => {
  it('connects real profiles both ways and never upgrades a comparison to a shared event', () => {
    const ids = new Set(people.map(({ id }) => id))
    const seen = new Set<string>()
    for (const {
      ids: [first, second],
      event,
    } of personPairs) {
      for (const id of [first, second]) {
        expect(ids.has(id), id).toBe(true)
        expect(seen.has(id), id).toBe(false)
        seen.add(id)
      }
      expect(pairedReading(first)?.personId).toBe(second)
      expect(pairedReading(second)?.personId).toBe(first)
      if (event) {
        const shared = events.find((e) => e.id === event)
        expect(shared?.people, event).toEqual(expect.arrayContaining([first, second]))
      }
    }
    expect(pairedReading('q14945020')?.eventId).toBeUndefined()
  })
})
