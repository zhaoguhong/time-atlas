import routes from '../data/generated/reading-links.json'
import type { Selection } from '../types'
const base = import.meta.env.BASE_URL
const events: Record<string, string> = Object.create(null)
const people: Record<string, string> = Object.create(null)
const dynasties = routes.dynasties as Record<string, string>
const polities = routes.polities as Record<string, string>
const places = routes.places as Record<string, string>
export const eventUrl = (id: string) => `${base}events/${events[id]}/`
export const personSlug = (id: string) => people[id]
export const personUrl = (id: string) => `${base}people/${people[id]}/`
export const dynastyUrl = (id: string) =>
  dynasties[id] ? `${base}dynasties/${dynasties[id]}/` : `${base}polities/${polities[id]}/`
export const placeUrl = (id: string) => `${base}places/${places[id]}/`
const records = new Map<string, Selection>()
routes.eventIds.forEach((id, index) => {
  const slug = routes.events[index]
  events[id] = typeof slug === 'number' ? id.slice(slug) : slug
  records.set(eventUrl(id), { type: 'event', id })
})
routes.personIds.forEach((id, index) => {
  people[id] = routes.people[index]
  records.set(personUrl(id), { type: 'person', id })
})
for (const id of [...Object.keys(dynasties), ...Object.keys(polities)])
  records.set(dynastyUrl(id), { type: 'dynasty', id })
for (const id of Object.keys(places)) records.set(placeUrl(id), { type: 'place', id })
export function recordFromPath(path: string) {
  path = path.replace(/\/index\.html$/, '/')
  return records.get(path.endsWith('/') ? path : `${path}/`) ?? null
}
export function recordUrl(selection: Selection | null) {
  return selection?.type === 'event'
    ? eventUrl(selection.id)
    : selection?.type === 'person'
      ? personUrl(selection.id)
      : selection?.type === 'dynasty'
        ? dynastyUrl(selection.id)
        : selection?.type === 'place'
          ? placeUrl(selection.id)
          : null
}
