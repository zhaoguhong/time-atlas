import { expect, test } from 'vitest'
import {
  conditions,
  destinations,
  grainDelivery,
  grainRoutes,
  grainSelection,
  methods,
} from './guanzhong-route'
import { grainActivityUrl } from '../lib/article-url'

test('all sixteen grain routes are portable and invalid plans use the introductory example', () => {
  for (const [city] of destinations)
    for (const [method] of methods)
      for (const [condition] of conditions) {
        const plan = { city, method, condition }
        const url = new URL(grainActivityUrl(plan, '/atlas/'), 'https://example.org')
        expect(url.pathname).toBe('/atlas/topics/guanzhong/')
        expect(url.hash).toBe('#topic-activity')
        expect(grainSelection(url.searchParams.get('grain'))).toEqual(plan)
      }
  for (const unsupported of [
    null,
    '',
    'changan.old',
    'changan.relay.drought',
    'changan.relay.flood.example',
    '//example.org',
  ]) {
    expect(grainSelection(unsupported)).toEqual({
      city: 'luoyang',
      method: 'old',
      condition: 'flood',
    })
  }
})

test('the same high water stops both deliveries but the storehouse releases the original boat', () => {
  for (const [city] of destinations) {
    const direct = grainDelivery(city, 'old', 'flood')
    const relay = grainDelivery(city, 'relay', 'flood')
    expect(direct.stop).toBe('mouth')
    expect(relay.stop).toBe('mouth')
    expect(direct.boat).toContain('走不开')
    expect(relay.boat).toContain('能先回去')
    expect(relay.shipment).toContain('河阴仓')
  }
})

test('Luoyang is east of both cart journeys, even when carts are unavailable', () => {
  for (const [method] of methods) {
    for (const [condition] of conditions) {
      const trip = grainDelivery('luoyang', method, condition)
      expect(grainRoutes[trip.mode]).toEqual(['to-luo'])
      if (condition !== 'flood') {
        expect(trip.stop).toBeNull()
        expect(trip.shipment).toBe('米到洛阳')
      }
    }
  }
})

test('the point where carts are required changes with the route to Changan', () => {
  const oldRoad = grainDelivery('changan', 'old', 'clear')
  const relay = grainDelivery('changan', 'relay', 'clear')
  expect(oldRoad.shipment).toBe('米到长安')
  expect(relay.shipment).toBe(oldRoad.shipment)
  expect(grainRoutes[oldRoad.mode]).toEqual(['to-luo', 'overland', 'from-shan', 'wei'])
  expect(grainRoutes[relay.mode]).toEqual(['to-rapids', 'bypass', 'to-shan', 'from-shan', 'wei'])
  expect(grainDelivery('changan', 'old', 'no-cart-luo').stop).toBe('luoyang')
  expect(grainDelivery('changan', 'relay', 'no-cart-luo').stop).toBeNull()
  expect(grainDelivery('changan', 'old', 'no-cart-sanmen').stop).toBeNull()
  expect(grainDelivery('changan', 'relay', 'no-cart-sanmen').stop).toBe('sanmen')
})
