import { BookOpen, Compass, LibraryBig, Layers3, Map as MapIcon, Route } from 'lucide-react'

export function DirectoryMenuLink({ base, onNavigate }: { base: string; onNavigate: () => void }) {
  return (
    <a
      className="icon-button"
      href={base + 'directory/'}
      aria-label="全站目录"
      onClick={onNavigate}
    >
      <LibraryBig size={18} aria-hidden="true" />
    </a>
  )
}

export default function AtlasNavigation({
  base,
  visualization,
  topicsActive,
  tracksActive,
  onHome,
  onTracks,
  onVisualization,
  onTopics,
}: {
  base: string
  visualization?: 'map' | 'pillar'
  tracksActive?: boolean
  topicsActive: boolean
  onHome: () => void
  onTracks: () => void
  onVisualization: (value: 'map' | 'pillar') => void
  onTopics: () => void
}) {
  return (
    <>
      <a
        className="brand"
        href={base}
        aria-label="山河纪 · Time Atlas，返回自由探索"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          onHome()
        }}
      >
        <span className="brand-mark">
          <Compass size={23} strokeWidth={1.4} />
        </span>
        <span>
          山河纪<small>TIME ATLAS</small>
        </span>
      </a>
      <nav className="main-nav" aria-label="主导航">
        <div className="header-view-switch" role="group" aria-label="探索模式">
          {(['map', 'pillar'] as const).map((value) => (
            <button
              key={value}
              aria-pressed={visualization === value}
              onClick={() => onVisualization(value)}
            >
              {value === 'map' ? (
                <MapIcon size={15} aria-hidden="true" />
              ) : (
                <Layers3 size={15} aria-hidden="true" />
              )}
              <span>{value === 'map' ? '地图' : '时空柱'}</span>
            </button>
          ))}
        </div>
        <a
          className="header-tracks"
          aria-current={tracksActive ? 'location' : undefined}
          href={base + 'tracks/'}
          aria-label="历史轨迹"
          onClick={(event) => {
            if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
              return
            event.preventDefault()
            onTracks()
          }}
        >
          <Route size={15} aria-hidden="true" />
          <span>轨迹</span>
        </a>
        <button
          data-main-topics
          aria-label="历史专题"
          aria-current={topicsActive ? 'true' : undefined}
          onClick={onTopics}
        >
          <BookOpen size={15} aria-hidden="true" />
          <span>专题</span>
        </button>
      </nav>
    </>
  )
}
