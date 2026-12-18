import { indexPolities } from '../lib/polity-index'
import type { Dynasty } from '../types'
import type { WorldPolity } from './world-polities'
import catalog from './generated/polity-catalog.json'

export type PolityText = Pick<Dynasty, 'context' | 'sections'>
export type PolitySummary = Omit<Dynasty, keyof PolityText>

export const dynasties: PolitySummary[] = catalog.dynasties
export const worldPolities = catalog.worldPolities as Omit<WorldPolity, keyof PolityText>[]
export const { byId: dynastyById, forMap: dynastyForMap } = indexPolities(dynasties)
export const { byId: worldPolityById, forMap: worldPolityForMap } = indexPolities(worldPolities)
