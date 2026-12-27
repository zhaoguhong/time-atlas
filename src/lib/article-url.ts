import { articleSlugs, articleSlug } from '../data/article-slugs'
import { canonicalArticleId } from '../data/article-groups'
import type { GrainSelection } from '../data/guanzhong-route'
export const siteBase = import.meta.env.BASE_URL
export const topicDirectoryUrl = `${siteBase}topics/`
export const articleUrl = (id: string) => `${topicDirectoryUrl}${articleSlug(id)}/`
export type ArticleTarget = number | 'activity'
/** The porcelain film retains the earlier #topic-activity bookmark. */
export const activityAnchor = (id: string) =>
  id === 'porcelain-world' ? 'topic-porcelain-lab' : 'topic-activity'

/** Keep a native fragment so that text-only readers land beside the same passage. */
export function grainActivityUrl({ city, method, condition }: GrainSelection, base = siteBase) {
  const value = [city, method, condition].join('.')
  return (
    base +
    'topics/' +
    articleSlug('guanzhong') +
    '/?grain=' +
    value +
    '#' +
    activityAnchor('guanzhong')
  )
}
const idsBySlug = new Map(Object.entries(articleSlugs).map(([id, slug]) => [slug, id]))
export function articleIdFromPath(path: string) {
  path = path.replace(/\/index\.html$/, '/')
  if (!path.startsWith(topicDirectoryUrl)) return null
  const slug = path.slice(topicDirectoryUrl.length).replace(/\/$/, '')
  return idsBySlug.get(slug) ?? null
}

/** Older bookmarks named either an article or the introduction to a retired guide. */
export function articleIdFromLegacyHash(hash: string) {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  if (params.has('event')) return null
  const article = params.get('article')
  if (article) return canonicalArticleId.get(article) ?? null
  const tour = params.get('tour')
  if (!tour || params.get('step') !== '-1') return null
  const destination = canonicalArticleId.get(tour)
  return destination && (destination !== tour || tour === 'buddhist-texts-and-networks')
    ? destination
    : null
}
