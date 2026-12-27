import { relocatedBookmarks, clockPath } from './data/relocated-readings'
import { topicExperiments } from './data/topic-experiments'
import { startAtlas, AtlasModuleError, offerReload } from './start-atlas'

export async function startInteractive(path: string) {
  const topic = document.querySelector<HTMLScriptElement>('#reading-topic')
  if (path === import.meta.env.BASE_URL && location.hash) {
    const params = new URLSearchParams(location.hash.slice(1))
    const id = params.get('article') ?? (params.get('step') === '-1' ? params.get('tour') : null)
    if (id && !params.has('event')) {
      const destination = relocatedBookmarks.get(id)
      if (destination) {
        const target = destination.startsWith('event:')
          ? (await import('./lib/record-url')).eventUrl(destination.slice(6))
          : import.meta.env.BASE_URL + clockPath
        location.replace(target)
        return
      }
    }
  }
  const experiment = Object.values(topicExperiments).find(
    ({ path: relative }) => path === `${import.meta.env.BASE_URL}${relative}`,
  )
  if (/^topics\/[a-z0-9-]+\/explore\/$/.test(path.slice(import.meta.env.BASE_URL.length)))
    void import('./stories/entry').then(({ mountStory }) => mountStory(path)).catch(offerReload)
  else if (experiment)
    void import('./topic-experiment-entry')
      .then(({ mountExperiment }) => mountExperiment(experiment))
      .catch(offerReload)
  else if (topic)
    void import('./topic-entry').then(({ mountTopic }) => mountTopic(topic)).catch(offerReload)
  else {
    async function launch() {
      try {
        if (!history.state?.trackRecord) {
          try {
            const key = 'time-atlas:reader-to-track'
            const origin = JSON.parse(sessionStorage.getItem(key) ?? 'null')
            sessionStorage.removeItem(key)
            if (
              origin?.to === location.href &&
              document.referrer &&
              new URL(document.referrer).origin === location.origin &&
              new URL(document.referrer).pathname === origin.from
            ) {
              history.replaceState(
                {
                  ...history.state,
                  trackRecord: origin.from,
                  fromStaticReader: true,
                  trackSteps: 0,
                },
                '',
              )
            }
          } catch {
            // Reading and browser navigation also work without storage.
          }
        }
        const oldPerson = /^tracks\/person-([a-z0-9-]+)\/$/.exec(
          path.slice(import.meta.env.BASE_URL.length),
        )
        if (oldPerson) {
          const id = oldPerson[1]
          const query = new URLSearchParams(location.search)
          if (!query.get('route') || query.get('route') === 'life-' + id) {
            const { journeyByPerson } = await import('./data/journeys')
            const journey = journeyByPerson.get(id)
            if (journey) {
              const node = journey.nodes.find((entry) => entry.id === query.get('stop'))
              const hash = new URLSearchParams({ person: id, journey: id })
              if (node) {
                hash.set('year', String(node.year))
                hash.set('point', node.id)
              } else hash.set('overview', '1')
              const directory = import.meta.env.BASE_URL + 'tracks/'
              const referrer = document.referrer ? new URL(document.referrer) : undefined
              const fromDirectory =
                referrer?.origin === location.origin &&
                [directory, directory.slice(0, -1), directory + 'index.html'].includes(
                  referrer.pathname,
                )
              const state = fromDirectory
                ? {
                    ...history.state,
                    trackDirectory: directory + referrer.search,
                    trackDirectoryScroll: 0,
                  }
                : history.state
              history.replaceState(state, '', import.meta.env.BASE_URL + '#' + hash)
            }
          }
        }
        await startAtlas()
      } catch (error) {
        if (error instanceof AtlasModuleError) return offerReload()
        const root = document.getElementById('root')!
        const retry = document.createElement('button')
        retry.textContent = '地图未能加载，点击重试'
        retry.onclick = () => {
          retry.disabled = true
          void launch()
        }
        root.querySelector('[data-atlas-retry]')?.remove()
        retry.dataset.atlasRetry = ''
        root.prepend(retry)
        retry.focus()
      }
    }
    void launch()
    // Start the engine alongside the catalog only for direct map visits.
    // The canvas error boundary handles a failed import when React mounts it.
    if (
      path === import.meta.env.BASE_URL &&
      (!location.hash || /^#year=-?\d+$/.test(location.hash))
    )
      void import('./components/HistoryMap').catch(() => {})
  }
}
