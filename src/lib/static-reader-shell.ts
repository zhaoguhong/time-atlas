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
    `<a href="${base}directory/">全部目录</a>` +
    Object.entries(readingDirectories)
      .map(([folder, name]) => `<a href="${base}${folder}/">${name}</a>`)
      .join('')
  return `<div id="root"><div class="static-reader" data-static-reader${key ? ` data-record-key="${escapeHtml(key)}"` : ''}><header class="reader-header"><a class="reader-brand" href="${base}">山河纪<small>TIME ATLAS</small></a><details><summary>浏览目录</summary><nav aria-label="内容目录">${navigation}</nav></details><button data-reader-theme aria-label="切换日间与夜间模式">日 / 夜</button></header><div class="reader-layout"><main class="reader-main"><div class="reader-breadcrumb">${breadcrumbHtml}</div><div class="reader-actions">${key ? '<button data-reader-map>在地图中查看</button><button data-reader-bookmark aria-pressed="false">收藏</button>' : ''}<button data-reader-share>分享</button></div><p class="reader-status" data-reader-status role="status"></p>${filter ? '<form class="reader-filter" data-reader-filter role="search" hidden><label>查找本页记录<input type="search" placeholder="输入名称、年代或关键词" /></label></form>' : ''}<div class="reader-body">${body}</div></main><aside class="reader-sidebar" data-reader-contents hidden><strong>本页目录</strong></aside></div></div></div>`
}
