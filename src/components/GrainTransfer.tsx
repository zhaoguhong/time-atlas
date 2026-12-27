import { useId, useState } from 'react'
import { grainLessonSources, grainTransferRoutes } from '../data/grain-map-lesson'
import GrainLessonMap from './GrainLessonMap'
import { incomingLedger, type Account } from '../stories/CanalLedger'
import { extraCapacity, monthlyCargo } from '../stories/grain'
import '../grain-transfer.css'
import './grain-handoff.css'

const [bahe, road, canal] = grainTransferRoutes

function Handoff({ account, back }: { account: Account; back: string }) {
  const { entry, label } = account
  const [trial, setTrial] = useState(entry.capacity)
  const landed = entry.delivered + entry.port
  const sent = Math.min(trial, landed)
  const remaining = landed - sent
  return (
    <section className="transfer-handoff" aria-label="通州当月粮账">
      <b>{label} · 万石</b>
      <p>
        通州月初存粮 {entry.openingPort}，运河送来 {entry.river}，海运送来 {entry.sea}
        。原方案运进京城 {entry.delivered}，通州留下 {entry.port}。
      </p>
      <label>
        试调当月进京上限 <b>{trial} 万石</b>
        <input
          type="range"
          aria-label="试调当月进京上限"
          min={0}
          max={monthlyCargo + extraCapacity}
          value={trial}
          onChange={(event) => setTrial(Number(event.currentTarget.value))}
        />
      </label>
      <div className="transfer-bar" aria-hidden="true">
        <span style={{ flexGrow: sent }} />
        <span style={{ flexGrow: remaining }} />
      </div>
      <p aria-live="polite">
        <b>
          进京 {sent} · 留在通州 {remaining}
        </b>{' '}
        {remaining
          ? '还差 ' + remaining + ' 万石运力才能送完。'
          : trial > landed
            ? '再加车船，也没有更多粮可送了。'
            : '恰好送完。'}
      </p>
      <a href={back}>← 返回{account.halfYear ? '第' + entry.month + '个月' : '单月'}粮账</a>
      <small>
        试算只改这一个月，返回时保留原方案。下面看元代有哪些运法，账上的假设运量不代表当年的实数。
      </small>
    </section>
  )
}

export default function GrainTransfer() {
  const [ledger] = useState(incomingLedger)
  const group = useId()
  const [oldRoute, setOldRoute] = useState<typeof bahe | typeof road>(bahe)
  const [originOpen, setOriginOpen] = useState(false)
  const routes = [oldRoute, canal]
  return (
    <section className="grain-transfer" aria-label="通州运粮实验">
      {ledger && <Handoff {...ledger} />}
      <fieldset className="transfer-choice">
        <legend>与通惠河对照的旧运法</legend>
        {[bahe, road].map((route) => (
          <label key={route.id}>
            <input
              type="radio"
              name={group}
              checked={route.id === oldRoute.id}
              onChange={() => setOldRoute(route)}
            />
            {route.label}
          </label>
        ))}
      </fieldset>
      <table className="transfer-comparison" aria-label="通州至大都，转运办法对照">
        <colgroup>
          <col className="transfer-row-label" />
          <col />
          <col />
        </colgroup>
        <thead>
          <tr>
            <td />
            {routes.map((route) => (
              <th key={route.id} scope="col">
                <span>{route.period}</span>
                {route.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">运粮经过</th>
            {routes.map((route) => (
              <td key={route.id}>
                <ol className="transfer-stages">
                  {route.stages.map((stage) => (
                    <li key={stage}>{stage}</li>
                  ))}
                </ol>
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row">谁来接手</th>
            {routes.map((route) => (
              <td key={route.id}>{route.handling}</td>
            ))}
          </tr>
          <tr>
            <th scope="row">通行条件</th>
            {routes.map((route) => (
              <td key={route.id}>{route.condition}</td>
            ))}
          </tr>
        </tbody>
      </table>
      <div className="transfer-references">
        <details onToggle={(e) => setOriginOpen(e.currentTarget.open)}>
          <summary>这批江南粮从哪里来？</summary>
          {originOpen && (
            <>
              <p>船从江南出海，绕过山东半岛，到直沽（今天津一带）后再沿内河转运到通州。</p>
              <div className="transfer-origin-maps">
                <GrainLessonMap region="sea" />
                <GrainLessonMap region="north" />
              </div>
            </>
          )}
        </details>
        <details>
          <summary>运输依据</summary>
          <ul>
            {grainLessonSources.map(({ label, href, detail }) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noreferrer">
                  {label}
                </a>
                <p>{detail}</p>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  )
}
