import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Link2, Maximize, Minimize } from 'lucide-react'
import { topicExperiments, type TopicExperimentKind } from '../data/topic-experiments'
import TopicExperimentBody from './TopicExperimentBody'
import '../topic-experiment-page.css'

const base = import.meta.env.BASE_URL

export default function TopicExperimentPage({ kind }: { kind: TopicExperimentKind }) {
  const experiment = topicExperiments[kind]
  const other = topicExperiments[kind === 'grain' ? 'shipwreck' : 'grain']
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement))
  const [fullscreenError, setFullscreenError] = useState(false)
  const [share, setShare] = useState<'idle' | 'copied' | 'manual'>('idle')
  const manualLink = useRef<HTMLInputElement>(null)
  const url = new URL(base + experiment.path, location.origin).href

  useEffect(() => {
    const sync = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  useEffect(() => {
    if (share === 'manual') {
      manualLink.current?.focus()
      manualLink.current?.select()
    }
  }, [share])

  async function toggleFullscreen() {
    setFullscreenError(false)
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setFullscreenError(true)
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url)
      setShare('copied')
    } catch {
      setShare('manual')
    }
  }

  return (
    <main className="experiment-page">
      <div className="experiment-page__sheet">
        <nav className="experiment-page__toolbar" aria-label="专题与分享">
          <a href={base + experiment.topicPath}>
            <ArrowLeft size={17} /> 返回专题
          </a>
          <div>
            <button onClick={copyLink} type="button">
              {share === 'copied' ? <Check size={16} /> : <Link2 size={16} />}
              <span aria-live="polite">{share === 'copied' ? '链接已复制' : '复制链接'}</span>
            </button>
            {document.fullscreenEnabled && (
              <button onClick={toggleFullscreen} aria-pressed={fullscreen} type="button">
                {fullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
                {fullscreen ? '退出全屏' : '全屏'}
              </button>
            )}
          </div>
        </nav>
        {share === 'manual' && (
          <label className="experiment-page__share">
            复制互动地址
            <input
              ref={manualLink}
              value={url}
              readOnly
              onFocus={(event) => event.target.select()}
            />
          </label>
        )}
        {fullscreenError && <p role="status">浏览器未能切换全屏，可以在当前窗口继续。</p>}

        <header className="experiment-page__heading">
          <span>
            山河纪 <span aria-hidden="true">/</span> {kind === 'grain' ? '元代漕运' : '南宋海贸'}
          </span>
          <h1>{experiment.title}</h1>
          <p>{experiment.description}</p>
        </header>
        <TopicExperimentBody kind={kind} />
        <footer className="experiment-page__footer">
          {kind === 'grain' && (
            <a href={base + 'events/tonghui/'}>
              相关史事 · 通惠河建成 <ArrowRight size={15} />
            </a>
          )}
          <a href={base + other.path}>
            另一个专题 · {other.title} <ArrowRight size={15} />
          </a>
        </footer>
      </div>
    </main>
  )
}
