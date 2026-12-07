import { useId, useState } from 'react'
import { grainLessonSources, grainTransferRoutes } from '../data/grain-map-lesson'
import GrainLessonMap from './GrainLessonMap'
import '../grain-transfer.css'

const [bahe, road, canal] = grainTransferRoutes

export default function GrainTransfer() {
  const group = useId()
  const [oldRoute, setOldRoute] = useState<typeof bahe | typeof road>(bahe)
  const [originOpen, setOriginOpen] = useState(false)
  const routes = [oldRoute, canal]
  return (
    <section className="grain-transfer" aria-label="通州运粮实验">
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
