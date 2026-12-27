import { setupReader } from './reader'
import { startAtlas, offerReload } from './start-atlas'
import './reader.css'

async function startPage() {
  const path = location.pathname.replace(/(?:\/index\.html|\/)?$/, '/')
  const reader = document.querySelector<HTMLElement>('[data-static-reader]')
  const { retryAtlasCanvas, ...historyState } = history.state ?? {}
  if (retryAtlasCanvas) history.replaceState(historyState, '')
  // A plain archive page does not need the directory's guided routes.
  if (historyState.questionStep || /[?&](?:guide|via)=/.test(location.search)) {
    try {
      const { prepareReadingEntry } = await import('./lib/reading-entry')
      prepareReadingEntry(reader)
    } catch {
      // The original address and native fragment still open the requested page.
    }
  }
  if (reader) {
    const extra = reader.querySelector<HTMLElement>('[data-reading-supplement]')
    if (extra)
      void import('./reading-supplement-entry')
        .then((m) => m.mountReadingSupplement(extra))
        .catch(() => {
          /* The static reading remains available. */
        })
    const resumeMap =
      (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type ===
        'back_forward' && history.state?.resumeMapRecord === path
    if (retryAtlasCanvas || resumeMap)
      void startAtlas().catch(() => setupReader(reader, startAtlas))
    else setupReader(reader, startAtlas)
  } else {
    void import('./interactive-entry')
      .then(({ startInteractive }) => startInteractive(path))
      .catch(offerReload)
  }
}

void startPage()
