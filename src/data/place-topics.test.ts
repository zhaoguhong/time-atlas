import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import PlaceTopics from '../components/PlaceTopics'
import { placeById } from '../lib/exploration'
import { storyParams } from '../lib/story-position'
import { linksToTracks } from '../lib/track-links'
import { oases } from '../stories/caravan-model'
import { stories } from '../stories/chapters'
import { activityByTopic } from './article-activities'
import { articleById } from './articles'
import { canalNetworkRoutes } from './canal-network'
import { placeTopicHref, placeTopics } from './place-topics'

const base = '/atlas/'

test('place links are ordinary subdirectory-safe anchors, distinct from the existing tracks', () => {
  const render = (placeId: string) =>
    renderToStaticMarkup(createElement(PlaceTopics, { placeId, base }))
  expect(render('unknown')).toBe('')
  for (const [placeId, links] of placeTopics) {
    expect(placeById.has(placeId)).toBe(true)
    const targets = new Set(linksToTracks('place', placeId, base).map((link) => link.href))
    const html = render(placeId)
    expect(html.match(/<a href=/g)).toHaveLength(links.length)
    for (const link of links) {
      const href = placeTopicHref(link, base)
      expect(href.startsWith(base + 'topics/')).toBe(true)
      expect(targets.has(href)).toBe(false)
      expect(html).toContain('href="' + href.replaceAll('&', '&amp;') + '"')
      targets.add(href)
    }
  }
})

test('chapter links and scene choices still point to the intended material', () => {
  const headings: Record<string, string> = { kaifeng: '从洛阳折向北京', luoyang: '洛阳交了粮' }
  for (const [placeId, links] of placeTopics) {
    for (const link of links) {
      const article = articleById.get(link.id)!.article
      if ('scene' in link) {
        const scene = stories[link.id].scenes[link.scene - 1]
        expect(scene).toBeDefined()
        const hash = placeTopicHref(link, base).split('#')[1]
        const params = storyParams(link.id, hash)
        expect(params.toString()).toBe(hash)
        if (placeId === 'dunhuang') {
          expect(scene.title).toContain('补给')
          expect(params.get('water')).toBe('1')
          expect(oases[Number(params.get('station'))].name).toBe('瓜州')
        }
        if (placeId === 'hangzhou') {
          const route = canalNetworkRoutes.find((route) => route.id === 'canal-ming-qing')
          expect(route?.stops.find((s) => s.id === params.get('reach'))?.name).toContain('杭州')
        }
      } else if (link.target === 'diamond-scroll') {
        expect(Object.values(article.headings ?? {}).join('')).toContain('展开868年')
      } else if (link.target === 'activity') {
        expect(Object.values(article.headings ?? {})).toContain(
          activityByTopic.get(link.id)?.heading,
        )
      } else {
        expect(article.headings?.[link.target]).toContain(headings[placeId])
      }
    }
  }
})
