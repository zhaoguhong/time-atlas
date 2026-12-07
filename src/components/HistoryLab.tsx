import { useState } from 'react'
import {
  historyLabByTopic,
  type DossierLabConfig,
  type MatrixLabConfig,
  type RelayLabConfig,
  type ScrollLabConfig,
} from '../data/history-labs'
import '../history-lab.css'

function LabSources({ sources }: { sources: { label: string; href: string }[] }) {
  if (!sources.length) return null
  return (
    <div className="hlab-sources">
      {sources.map((source) => (
        <a key={source.href} href={source.href} target="_blank" rel="noopener noreferrer">
          {source.label} ↗
        </a>
      ))}
    </div>
  )
}

function RelayLab({ lab }: { lab: RelayLabConfig }) {
  const [disrupted, setDisrupted] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)
  const step = lab.steps[stepIndex] ?? lab.steps[0]

  return (
    <div className="hlab" data-lab-kind="relay">
      <div className="hlab-mode-switch" role="group" aria-label="切换推演情景">
        <button type="button" aria-pressed={!disrupted} onClick={() => setDisrupted(false)}>
          {lab.normalLabel}
        </button>
        <button
          type="button"
          data-tone="alert"
          aria-pressed={disrupted}
          onClick={() => setDisrupted(true)}
        >
          {lab.disruptedLabel}
        </button>
      </div>
      <p className="hlab-mode-note" data-tone={disrupted ? 'alert' : 'normal'}>
        {disrupted ? lab.disruptedNote : lab.normalNote}
      </p>
      <ol className="hlab-track" aria-label="选择关键节点">
        {lab.steps.map((item, index) => (
          <li key={item.place + item.date}>
            <button
              type="button"
              aria-pressed={index === stepIndex}
              onClick={() => setStepIndex(index)}
            >
              <span className="hlab-step-num">{String(index + 1).padStart(2, '0')}</span>
              <span className="hlab-step-meta">
                <small>{item.date}</small>
                <strong>{item.place}</strong>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="hlab-card" role="status" aria-live="polite">
        <header className="hlab-card-head">
          <span>{step.date}</span>
          <strong>
            {step.place} · {step.actor}
          </strong>
        </header>
        <p>{disrupted ? step.disruptedSummary : step.summary}</p>
      </div>
      {!!lab.metrics?.length && (
        <div className="hlab-metrics" aria-label="连锁影响刻度">
          {lab.metrics.map((metric) => {
            const value = disrupted ? metric.disruptedValue : metric.normalValue
            const text = disrupted ? metric.disruptedText : metric.normalText
            return (
              <div className="hlab-metric-row" key={metric.label}>
                <div className="hlab-metric-label">
                  <span>{metric.label}</span>
                  <small>{text}</small>
                </div>
                <div className="hlab-bar-track" aria-hidden="true">
                  <i style={{ width: `${value}%` }} data-tone={disrupted ? 'alert' : 'normal'} />
                </div>
              </div>
            )
          })}
        </div>
      )}
      <LabSources sources={lab.sources} />
    </div>
  )
}

function DossierLab({ lab }: { lab: DossierLabConfig }) {
  const [caseIndex, setCaseIndex] = useState(0)
  const current = lab.cases[caseIndex] ?? lab.cases[0]

  return (
    <div className="hlab" data-lab-kind="dossier">
      <div className="hlab-tabs" role="group" aria-label={lab.groupLabel}>
        {lab.cases.map((item, index) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={index === caseIndex}
            onClick={() => setCaseIndex(index)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="hlab-dossier-body" role="status" aria-live="polite">
        <div className="hlab-takeaway">
          <span className="hlab-badge">{current.tag}</span>
          <p>{current.takeaway}</p>
        </div>
        <div className="hlab-cards" data-columns={current.cards.length >= 3 ? '3' : '2'}>
          {current.cards.map((card) => (
            <figure className="hlab-source-card" key={card.label}>
              <figcaption>
                <strong>{card.label}</strong>
                <span>{card.role}</span>
              </figcaption>
              {card.quote && <blockquote>「{card.quote}」</blockquote>}
              <p>{card.body}</p>
            </figure>
          ))}
        </div>
      </div>
      <LabSources sources={lab.sources} />
    </div>
  )
}

function MatrixLab({ lab }: { lab: MatrixLabConfig }) {
  const [entryIndex, setEntryIndex] = useState(0)
  const current = lab.entries[entryIndex] ?? lab.entries[0]

  return (
    <div className="hlab" data-lab-kind="matrix">
      <div className="hlab-tabs" role="group" aria-label={lab.groupLabel}>
        {lab.entries.map((entry, index) => (
          <button
            key={entry.label}
            type="button"
            aria-pressed={index === entryIndex}
            onClick={() => setEntryIndex(index)}
          >
            {entry.label}
          </button>
        ))}
      </div>
      <div className="hlab-card" role="status" aria-live="polite">
        <header className="hlab-card-head">
          <span>{current.period}</span>
          <strong>{current.headline}</strong>
        </header>
        <div className="hlab-stats">
          {current.stats.map((stat) => (
            <div className="hlab-stat-item" key={stat.label}>
              <div className="hlab-stat-top">
                <span>{stat.label}</span>
                <b>{stat.value}</b>
              </div>
              {stat.ratio !== undefined && (
                <div className="hlab-bar-track" aria-hidden="true">
                  <i style={{ width: `${stat.ratio}%` }} />
                </div>
              )}
            </div>
          ))}
        </div>
        <p>{current.summary}</p>
        <p className="hlab-detail">{current.detail}</p>
      </div>
      <LabSources sources={lab.sources} />
    </div>
  )
}

function ScrollLab({ lab }: { lab: ScrollLabConfig }) {
  const [segIndex, setSegIndex] = useState(0)
  const current = lab.segments[segIndex] ?? lab.segments[0]

  return (
    <div className="hlab" data-lab-kind="scroll">
      <p className="hlab-scroll-hint">{lab.directionHint}</p>
      <div className="hlab-scroll-strip" role="group" aria-label="卷轴分段结构">
        {lab.segments.map((seg, index) => (
          <button
            key={seg.id}
            type="button"
            aria-pressed={index === segIndex}
            onClick={() => setSegIndex(index)}
          >
            <small>{seg.position}</small>
            <strong>{seg.label}</strong>
          </button>
        ))}
      </div>
      <div className="hlab-card" role="status" aria-live="polite">
        <header className="hlab-card-head">
          <span>{current.position}</span>
          <strong>
            {current.label} · {current.badge}
          </strong>
        </header>
        {current.excerpt && (
          <blockquote className="hlab-scroll-quote">「{current.excerpt}」</blockquote>
        )}
        <p>{current.summary}</p>
        <p className="hlab-detail">{current.detail}</p>
      </div>
      <LabSources sources={lab.sources} />
    </div>
  )
}

export default function HistoryLab({ topicId }: { topicId: string }) {
  const lab = historyLabByTopic.get(topicId)
  if (!lab) return null
  if (lab.kind === 'relay') return <RelayLab lab={lab} />
  if (lab.kind === 'dossier') return <DossierLab lab={lab} />
  if (lab.kind === 'scroll') return <ScrollLab lab={lab} />
  return <MatrixLab lab={lab} />
}
