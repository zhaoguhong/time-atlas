import type { TrackCollection } from './track-atlas'

// Keep only stable ids on this device. Never follow a URL supplied by storage.
const key = 'time-atlas:track-stop:v1'
export function rememberTrackStop(collection: string, route: string, stop: string) {
  try {
    localStorage.setItem(key, JSON.stringify({ collection, route, stop }))
  } catch {
    // Browsing also works when storage is disabled.
  }
}

export function lastTrackStop(collections: TrackCollection[]) {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? 'null')
    const collection = collections.find((item) => item.id === value?.collection)
    const route = collection?.routes.find((item) => item.id === value.route)
    const stop = route?.stops.find((item) => item.id === value.stop)
    if (collection && route && stop)
      return { collection, route, stop, index: route.stops.indexOf(stop) }
  } catch {
    // Ignore missing or malformed records.
  }
}
