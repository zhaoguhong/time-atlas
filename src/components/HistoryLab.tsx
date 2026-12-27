import { useState } from 'react'
import {
  historyLabByTopic,
  qinDispatches,
  type DossierLabConfig,
  type MatrixLabConfig,
  type MatrixEntry,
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

function QinDispatchComparison() {
  const [chosen, choose] = useState<(typeof qinDispatches)[number]>()
  const longest = Math.max(...qinDispatches.map((row) => row.days))
  return (
    <div className="hlab-dispatch" role="group" aria-label="核对三封公文的收发日期">
      <div className="hlab-dispatch-row" aria-hidden="true">
        <span>郡发文</span>
        <span>迁陵收</span>
        <span>用时</span>
        <span>转县尉</span>
      </div>
      {qinDispatches.map((row) => (
        <button
          type="button"
          className="hlab-dispatch-row"
          key={row.sent}
          aria-pressed={chosen === row}
          aria-label={`二月${row.sent}日郡发文，三月${row.received}日迁陵收到，用时${row.days}天，三月${row.forwarded}日转县尉`}
          onClick={() => choose(row)}
        >
          <span>二月{row.sent}</span>
          <span>三月{row.received}</span>
          <strong>{row.days}天</strong>
          <span>三月{row.forwarded}</span>
          <i aria-hidden="true" style={{ width: `${(row.days / longest) * 100}%` }} />
        </button>
      ))}
      <p className="hlab-mode-note" role="status">
        {chosen?.finding ?? '留意最右一栏。县尉最早何时能看到这份公文？'}
      </p>
    </div>
  )
}

function RelayLab({ lab }: { lab: RelayLabConfig }) {
  const [disrupted, setDisrupted] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)
  const step = lab.steps[stepIndex] ?? lab.steps[0]

  return (
    <div className="hlab" data-lab-kind="relay">
      {lab.topicId === 'qin-unification' && <QinDispatchComparison />}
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
        <table className="hlab-cotton" data-interrupted={disrupted}>
          <caption>从到港的原棉到一家人的周薪</caption>
          <thead>
            <tr>
              <th scope="col">环节</th>
              <th scope="col">通常年景</th>
              <th scope="col">封锁期间</th>
            </tr>
          </thead>
          <tbody>
            {lab.metrics.map((metric) => (
              <tr key={metric.label}>
                <th scope="row">{metric.label}</th>
                <td>{metric.normalText}</td>
                <td>{metric.disruptedText}</td>
              </tr>
            ))}
          </tbody>
        </table>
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

function PorcelainDetail({ object }: { object: NonNullable<MatrixEntry['object']> }) {
  const [zoomed, setZoomed] = useState(false)
  const [turned, setTurned] = useState(false)
  return (
    <figure className="hlab-object">
      <div
        className="hlab-object-photo"
        data-ewer={!!object.rotate}
        data-zoomed={zoomed}
        data-turned={turned}
      >
        <img
          src={import.meta.env.BASE_URL + object.src}
          alt={object.alt}
          loading="lazy"
          decoding="async"
        />
      </div>
      <figcaption>
        <div className="hlab-tabs">
          <button type="button" aria-pressed={zoomed} onClick={() => setZoomed((v) => !v)}>
            {zoomed ? '还原大小' : '放大细看'}
          </button>
          {object.rotate && (
            <button type="button" aria-pressed={turned} onClick={() => setTurned((v) => !v)}>
              {turned ? '转回原位' : '旋转半圈'}
            </button>
          )}
        </div>
        <span role="status">
          {object.rotate
            ? turned
              ? object.detail
              : object.question
            : zoomed
              ? object.detail
              : object.question}
        </span>
        <small>大都会艺术博物馆开放馆藏 · CC0</small>
      </figcaption>
    </figure>
  )
}

function VesselMarks({ count, completed = count }: { count: number; completed?: number }) {
  return (
    <div className="hlab-vessels" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 18"
          fill={i < completed ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinejoin="round"
        >
          <path d="M1 11 L23 9 19 16 H5 Z M7 10 V6 H16 V9.5 M12 6 V1" />
        </svg>
      ))}
    </div>
  )
}

function CompareCities({ entries }: { entries: MatrixEntry[] }) {
  const [row, select] = useState(0)
  return (
    <details className="hlab-cities">
      <summary>把三座古城放在一起看</summary>
      <div className="hlab-tabs" role="group" aria-label="选择对照项目">
        {entries[0].stats.map(({ label }, i) => (
          <button type="button" key={label} aria-pressed={row === i} onClick={() => select(i)}>
            {label}
          </button>
        ))}
      </div>
      <dl aria-live="polite">
        {entries.map((entry) => (
          <div key={entry.label}>
            <dt>{entry.label}</dt>
            <dd>{entry.stats[row].value}</dd>
          </div>
        ))}
      </dl>
    </details>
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
      <div className="hlab-card" aria-live="polite">
        <header className="hlab-card-head">
          <span>{current.period}</span>
          <strong>{current.headline}</strong>
        </header>
        {current.object && <PorcelainDetail key={current.object.src} object={current.object} />}
        <div className="hlab-stats">
          {current.stats.map((stat) => (
            <div className="hlab-stat-item" key={stat.label}>
              <div className="hlab-stat-top">
                <span>{stat.label}</span>
                <b>
                  {stat.completed !== undefined
                    ? `${stat.completed} 艘 / 共 ${stat.ships} 艘`
                    : stat.ships
                      ? `${stat.ships} 艘 · ${stat.value}`
                      : stat.value}
                </b>
              </div>
              {stat.ships && <VesselMarks count={stat.ships} completed={stat.completed} />}
            </div>
          ))}
        </div>
        {current.vesselKey && <small className="hlab-key">{current.vesselKey}</small>}
        <p>{current.summary}</p>
        <p className="hlab-detail">{current.detail}</p>
      </div>
      {lab.topicId === 'west-asian-urban-worlds' && <CompareCities entries={lab.entries} />}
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
