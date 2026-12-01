import type { LngLatBoundsLike } from 'maplibre-gl'

export interface SilkRoadView {
  label: string
  bounds?: LngLatBoundsLike
  routeIds?: string[]
}

export const silkRoadViews: SilkRoadView[] = [
  {
    label: '河西与西域',
    routeIds: ['silk-north', 'silk-south'],
    bounds: [
      [73, 35],
      [110, 44],
    ],
  },
  {
    label: '印度洋',
    routeIds: ['zheng-seventh', 'gama-outbound'],
    bounds: [
      [36, -10],
      [123, 31],
    ],
  },
  { label: '全部路线' },
]
