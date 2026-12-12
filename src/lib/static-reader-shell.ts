import { readingDirectories } from './seo'
const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!,
  )
export function readerShell({
  base,
  key,
  breadcrumbHtml,
  filter,
  body,
}: {
  base: string
  key?: string
  breadcrumbHtml: string
  filter: boolean
  body: string
}) {
  const navigation =
    `<a href="${base}directory/">全站目录</a>` +
    Object.entries(readingDirectories)
      .map(([folder, name]) => `<a href="${base}${folder}/">${name}</a>`)
      .join('')
  return `<div id="root"><div class="static-reader" data-static-reader${key ? ` data-record-key="${escapeHtml(key)}"` : ''}><header class="reader-header"><a class="reader-brand" href="${base}">山河纪<small>TIME ATLAS</small></a><nav class="reader-primary" aria-label="主导航"><a href="${base}">地图</a><a href="${base}#visual=pillar">时空柱</a><a href="${base}tracks/">轨迹</a><a href="${base}topics/">专题</a></nav><details class="reader-more"><summary aria-label="更多操作">⋯</summary><div class="reader-more-items"><a href="${base}directory/">全站目录</a><button type="button" data-reader-theme hidden>切换日间与夜间模式</button></div></details></header><div class="reader-layout"><main class="reader-main"><div class="reader-breadcrumb">${breadcrumbHtml}</div><div class="reader-actions" inert>${key ? '<button data-reader-map>在地图中查看</button><button data-reader-bookmark aria-pressed="false">收藏</button>' : ''}<button data-reader-share>分享</button></div><p class="reader-status" data-reader-status role="status"></p>${filter ? '<form class="reader-filter" data-reader-filter role="search" hidden><label>查找本页记录<input type="search" placeholder="输入名称、年代或关键词" /></label></form>' : ''}<div class="reader-body">${body}</div><details class="reader-archive-links"><summary>按类别浏览</summary><nav aria-label="内容目录">${navigation}</nav></details></main><aside class="reader-sidebar" data-reader-contents hidden><strong>本页目录</strong></aside></div></div></div>`
}
