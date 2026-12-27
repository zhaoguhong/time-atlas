import {
  preferencesKey,
  readStoredPreferences,
  rememberRecord,
  saveBookmarks,
} from './lib/reading-storage'
import { AtlasModuleError, offerReload } from './start-atlas'
import { relocatedBookmarks } from './data/relocated-readings'
import { articleSlugs } from './data/article-slugs'
import { followDocumentHistory } from './lib/document-navigation'
import type { TopicAction } from './lib/topic-action'
import type { NavigationView } from './lib/navigation'

/** Enhance generated HTML without loading React, the catalog or the map engine. */
export function setupReader(
  root: HTMLElement,
  startAtlas: (action?: TopicAction) => Promise<unknown>,
) {
  const path = new URL(document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!.href)
    .pathname
  const key = root.dataset.recordKey
  const title = root.querySelector('h1')?.textContent ?? document.title
  const status = root.querySelector<HTMLElement>('[data-reader-status]')!
  const positionKey = `time-atlas:reader-position:${path}`
  const actions = root.querySelector<HTMLElement>('.reader-actions')!
  actions.removeAttribute('inert')
  if (key) actions.append(status)
  let notice: ReturnType<typeof setTimeout> | undefined
  const announce = (text: string, temporary = false) => {
    clearTimeout(notice)
    status.textContent = text
    if (temporary)
      notice = setTimeout(() => {
        status.textContent = ''
      }, 3000)
  }
  // Tracking parameters and index.html are not part of a reading address.
  // Preserve an explicit map context until the reader asks to open the atlas.
  if (!location.hash) history.replaceState(history.state, '', path)

  const lifecycle = new AbortController()
  lifecycle.signal.addEventListener('abort', followDocumentHistory(), { once: true })
  if (key) {
    const dismiss = (event: KeyboardEvent | PointerEvent) => {
      if (!status.textContent || status.contains(event.target as Node)) return
      if (!(event instanceof KeyboardEvent) || event.key === 'Escape') announce('')
    }
    document.addEventListener('pointerdown', dismiss, { signal: lifecycle.signal })
    document.addEventListener('keydown', dismiss, { signal: lifecycle.signal })
  }
  const more = root.querySelector<HTMLDetailsElement>('.reader-more')
  const moreSummary = more?.querySelector('summary')
  const closeMore = () => {
    if (!more?.open) return
    more.open = false
    moreSummary?.focus()
  }
  if (more) {
    document.addEventListener(
      'pointerdown',
      (event) => {
        if (more.open && !more.contains(event.target as Node)) more.open = false
      },
      { signal: lifecycle.signal },
    )
    more.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMore()
    })
  }
  let leaving = false
  root.querySelector('.reader-primary')?.addEventListener('click', async (event) => {
    if (
      !(event instanceof MouseEvent) ||
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return
    const link = (event.target as Element).closest<HTMLAnchorElement>('a')
    if (!link) return
    const base = import.meta.env.BASE_URL
    const action =
      link.pathname === base + 'tracks/'
        ? 'tracks'
        : link.pathname === base + 'topics/'
          ? 'topics'
          : undefined
    if (!action) return
    event.preventDefault()
    if (leaving) return
    leaving = true
    try {
      await startAtlas({ type: action })
      lifecycle.abort()
    } catch {
      leaving = false
      location.assign(link.href)
    }
  })
  if (key) {
    const entry = history.state?.timeAtlas
    const selected = entry?.view?.selection
    const stack: NavigationView[] =
      entry?.version === 1 && Array.isArray(entry.stack) ? entry.stack : []
    const last = stack.at(-1)
    const source = last?.articleId
      ? last
      : stack.find((view) => view.articleId && view.articleId === entry.view?.tourState?.id)
    // A fresh share has no navigation stack. Only offer the article the reader
    // actually came from in this tab, including a link outside its event guide.
    if (
      selected &&
      key === `${selected.type}:${selected.id}` &&
      source?.mode === 'tours' &&
      source.articleId &&
      Object.hasOwn(articleSlugs, source.articleId)
    ) {
      const back = document.createElement('a')
      back.href = `${import.meta.env.BASE_URL}topics/${articleSlugs[source.articleId]}/`
      back.textContent = '返回原专题'
      actions.prepend(back)
    }
    try {
      rememberRecord({ key, title, hash: path })
    } catch {
      // Persisting recent items is independent of restoring the scroll position.
    }
    try {
      const saved = Number(localStorage.getItem(positionKey))
      if (
        !history.state?.trackReaderPosition &&
        Number.isFinite(saved) &&
        saved > 0 &&
        !location.hash
      ) {
        // On a reload from the map the browser can still restore its own
        // position (the top) after the first paint. Let that happen first.
        const restore = () =>
          requestAnimationFrame(() => {
            if (!leaving && !location.hash) window.scrollTo({ top: saved, behavior: 'instant' })
          })
        if (document.readyState === 'complete') restore()
        else window.addEventListener('pageshow', restore, { once: true, signal: lifecycle.signal })
      }
    } catch {
      /* Reading works without local storage. */
    }
    let timer: ReturnType<typeof setTimeout> | undefined
    const save = () => {
      clearTimeout(timer)
      if (leaving) return
      try {
        localStorage.setItem(positionKey, String(window.scrollY))
      } catch {
        /* optional */
      }
    }
    addEventListener(
      'scroll',
      () => {
        clearTimeout(timer)
        timer = setTimeout(save, 120)
      },
      { passive: true, signal: lifecycle.signal },
    )
    addEventListener('pagehide', save, { signal: lifecycle.signal })

    // Back can recreate the lightweight document or resume it from bfcache.
    // Apply the departure position after the reader has rebuilt its contents.
    const readingDetails = () => root.querySelectorAll<HTMLDetailsElement>('.reader-body details')
    const trackTriggers = () =>
      Array.from(root.querySelectorAll<HTMLElement>('.reader-body a[href], [data-reader-journey]'))
    const restoreTrackPosition = () => {
      const position = history.state?.trackReaderPosition
      if (position?.path !== path || !Number.isFinite(position.top)) return
      requestAnimationFrame(() => {
        readingDetails().forEach((section, index) => {
          if (typeof position.disclosures?.[index] === 'boolean')
            section.open = position.disclosures[index]
        })
        const trigger = trackTriggers()[position.trigger]
        if (trigger && Number.isFinite(position.offset)) {
          // Restore the same passage even if the viewport has reflowed its text.
          trigger.scrollIntoView({ block: 'center', behavior: 'instant' })
          trigger.focus({ preventScroll: true })
          window.scrollBy({
            top: trigger.getBoundingClientRect().top - position.offset,
            behavior: 'instant',
          })
        } else window.scrollTo({ top: position.top, behavior: 'instant' })
        const { trackReaderPosition: _position, ...state } = history.state
        history.replaceState(state, '')
        history.scrollRestoration = position.restoration
      })
    }
    window.addEventListener('pageshow', restoreTrackPosition, { signal: lifecycle.signal })
    const bookmark = root.querySelector<HTMLButtonElement>('[data-reader-bookmark]')!
    const currentBookmarks = () => [
      ...new Set(
        readStoredPreferences().bookmarks.map((old) =>
          old.startsWith('topic:') ? (relocatedBookmarks.get(old.slice(6)) ?? old) : old,
        ),
      ),
    ]
    const updateBookmark = () => {
      const selected = currentBookmarks().includes(key)
      bookmark.setAttribute('aria-pressed', String(selected))
      bookmark.textContent = selected ? '已收藏' : '收藏'
    }
    updateBookmark()
    window.addEventListener('pageshow', updateBookmark, { signal: lifecycle.signal })
    window.addEventListener(
      'storage',
      (event) => {
        if (event.key === preferencesKey || event.key === null) updateBookmark()
      },
      { signal: lifecycle.signal },
    )
    bookmark.addEventListener('click', () => {
      const bookmarks = currentBookmarks()
      const next = bookmarks.includes(key)
        ? bookmarks.filter((value) => value !== key)
        : [...bookmarks, key]
      if (saveBookmarks(next)) updateBookmark()
      else announce('此浏览器暂时无法保存收藏。')
    })
    const mapButton = root.querySelector<HTMLButtonElement>('[data-reader-map]')!
    const journeyButton = root.querySelector<HTMLButtonElement>('[data-reader-journey]')
    const launch = async (button: HTMLButtonElement, action?: TopicAction) => {
      if (leaving) return
      save()
      leaving = true
      button.disabled = true
      const label = button.textContent
      button.textContent = '正在打开地图…'
      document.documentElement.dataset.atlasLaunch = 'map'
      try {
        await startAtlas(action)
        clearTimeout(timer)
        lifecycle.abort()
      } catch (error) {
        delete document.documentElement.dataset.atlasLaunch
        leaving = false
        button.disabled = false
        button.textContent = action ? label : '重新打开地图'
        if (error instanceof AtlasModuleError) return offerReload()
        announce('地图暂时未能加载，正文仍可阅读。请检查网络后重试。')
      }
    }
    mapButton.addEventListener('click', () => void launch(mapButton))
    // A native visit keeps this document (and its reading position) in history.
    function rememberTrackLink(href: string, trigger: HTMLElement) {
      save()
      history.replaceState(
        {
          ...history.state,
          trackReaderPosition: {
            path,
            top: window.scrollY,
            trigger: trackTriggers().indexOf(trigger),
            offset: trigger.getBoundingClientRect().top,
            disclosures: Array.from(readingDetails(), (section) => section.open),
            restoration: history.scrollRestoration,
          },
        },
        '',
      )
      history.scrollRestoration = 'manual'
      try {
        sessionStorage.setItem(
          'time-atlas:reader-to-track',
          JSON.stringify({ from: location.pathname, to: href }),
        )
      } catch {
        // The browser's Back action still works without storage.
      }
    }
    root.addEventListener(
      'click',
      (event) => {
        if (
          event.defaultPrevented ||
          event.button ||
          event.metaKey ||
          event.ctrlKey ||
          event.altKey ||
          event.shiftKey
        )
          return
        const link =
          event.target instanceof Element
            ? event.target.closest<HTMLAnchorElement>('a[href]')
            : null
        if (!link || link.origin !== location.origin || (link.target && link.target !== '_self'))
          return
        const base = import.meta.env.BASE_URL
        if (
          (link.pathname.startsWith(base + 'tracks/') && link.pathname !== base + 'tracks/') ||
          (link.pathname === base && new URLSearchParams(link.hash.slice(1)).has('journey'))
        )
          rememberTrackLink(link.href, link)
      },
      { signal: lifecycle.signal },
    )
    if (journeyButton && key.startsWith('person:')) {
      const fallback = root.querySelector<HTMLAnchorElement>('[data-reader-journey-fallback]')
      if (fallback) {
        const href = fallback.href
        fallback.remove()
        journeyButton.hidden = false
        journeyButton.addEventListener(
          'click',
          () => {
            rememberTrackLink(href, journeyButton)
            location.assign(href)
          },
          { signal: lifecycle.signal },
        )
      }
    }
  }

  const themeButton = root.querySelector<HTMLButtonElement>('[data-reader-theme]')
  if (themeButton) themeButton.hidden = false
  themeButton?.addEventListener('click', () => {
    closeMore()
    const mode = document.documentElement.dataset.colorMode === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.colorMode = mode
    document.documentElement.style.colorScheme = mode
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', mode === 'dark' ? '#142127' : '#fffefb')
    try {
      localStorage.setItem('time-atlas:color-mode:v1', mode)
    } catch {
      /* optional */
    }
  })
  root.querySelector('[data-reader-share]')?.addEventListener('click', async () => {
    const url = new URL(path, location.origin).href
    try {
      await navigator.clipboard.writeText(url)
      announce('阅读链接已复制。', true)
    } catch {
      announce(`分享地址：${url}`)
    }
  })

  const contents = root.querySelector<HTMLElement>('[data-reader-contents]')!
  const headings = [...root.querySelectorAll<HTMLElement>('article h2')]
  if (headings.length > 1) {
    const list = document.createElement('ol')
    headings.forEach((heading, index) => {
      heading.id ||= `section-${index + 1}`
      heading.tabIndex = -1
      const item = document.createElement('li')
      const link = document.createElement('a')
      link.href = `#${heading.id}`
      link.textContent = heading.textContent
      item.append(link)
      list.append(item)
    })
    contents.append(list)
    contents.hidden = false
    if (key) {
      const menu = document.createElement('details')
      menu.className = 'reader-contents-menu'
      const toggle = document.createElement('summary')
      toggle.textContent = '目录'
      toggle.setAttribute('aria-label', '本页目录')
      menu.append(toggle, list.cloneNode(true))
      actions.append(menu)
      menu.addEventListener('click', (event) => {
        if (event.target instanceof HTMLAnchorElement) menu.open = false
      })
      menu.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || !menu.open) return
        menu.open = false
        toggle.focus()
      })
      document.addEventListener(
        'pointerdown',
        (event) => {
          if (menu.open && !menu.contains(event.target as Node)) menu.open = false
        },
        { signal: lifecycle.signal },
      )
      menu.addEventListener('focusout', (event) => {
        if (event.relatedTarget && !menu.contains(event.relatedTarget as Node)) menu.open = false
      })
    }
  }
  const filter = root.querySelector<HTMLFormElement>('[data-reader-filter]')
  if (filter) {
    filter.hidden = false
    const input = filter.querySelector('input')!
    const rows = [...root.querySelectorAll<HTMLElement>('.reader-body > ul > li')]
    let index: Promise<{ matches: (query: string) => boolean[] }> | undefined
    function loadFilter() {
      return (index ??= import('./lib/search-text')
        .then(({ normalizeSearchText, matchesFields, prepareQuery }) => {
          const records = rows.map((row) => normalizeSearchText(row.textContent ?? ''))
          return {
            matches(query: string) {
              const prepared = prepareQuery(query)
              return records.map((record) => matchesFields([record], prepared))
            },
          }
        })
        .catch((error) => {
          index = undefined
          throw error
        }))
    }
    filter.addEventListener('submit', (event) => event.preventDefault())
    input.addEventListener('input', async () => {
      let matches: boolean[]
      try {
        const filter = await loadFilter()
        matches = filter.matches(input.value)
      } catch {
        const terms = input.value.toLowerCase().trim().split(/\s+/)
        matches = rows.map((row) =>
          terms.every((term) => row.textContent?.toLowerCase().includes(term)),
        )
      }
      let count = 0
      rows.forEach((row, index) => {
        row.hidden = !matches[index]
        if (!row.hidden) count++
      })
      announce(`找到 ${count} 条记录`)
    })
  }
}
