const GENERIC_LOCATION_PATTERNS = [
  /^坐标为(?:文中|所述).*?(?:阅读参照|地域参照)/,
  /^地点为城市或地区参照，不表示事件只发生在这一坐标。$/,
  /^标记为今城市附近的参照点，不代表历史建筑的精确位置。$/,
  /^标记为.*?区域参照，非单一事件现场。$/,
]

const REDUNDANT_SOURCE_NOTE_PATTERNS = [
  /^原典参考；本站介绍为现代中文编写，未复制原文。$/,
  /^史实与年代参考；中文叙述由本站独立编写。$/,
  /^古籍参考；事件简介、背景和影响为现代中文整理。$/,
  /^存续纪年和简介为现代中文整理；导航分期与疆域数据的原始分组另行说明。$/,
]

/** Hide boilerplate coordinate disclaimers while preserving genuine historical-geography notes. */
export function visibleLocationNote(note?: string): string | undefined {
  const trimmed = note?.trim()
  if (!trimmed) return undefined
  if (GENERIC_LOCATION_PATTERNS.some((pattern) => pattern.test(trimmed))) return undefined
  return trimmed
}

/** Hide purely redundant phrasing while preserving verification status and genuine source notes. */
export function visibleSourceNote(note?: string): string | undefined {
  const trimmed = note?.trim()
  if (!trimmed) return undefined
  // Merged citations separate complete notes with 。；. Internal semicolons
  // can qualify a historical claim and must stay with the surrounding text.
  const notes = trimmed
    .split(/(?<=。)；|\r?\n/)
    .map((part) => part.trim())
    .filter((part) => part && !REDUNDANT_SOURCE_NOTE_PATTERNS.some((pattern) => pattern.test(part)))
  return [...new Set(notes)].join('\n') || undefined
}
