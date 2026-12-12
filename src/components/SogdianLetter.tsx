import { useEffect, useId, useRef, useState } from 'react'
import {
  letterCollection,
  letterContext,
  letterLayers,
  letterPlaces,
  letterTranslation,
  type LetterLayer,
} from '../data/sogdian-letter'
import '../sogdian-letter.css'

const tileSize = 256
const worldSize = tileSize * 16
const west = ((60 + 180) / 360) * worldSize
const mapWidth = (62 / 360) * worldSize
function northing(lat: number) {
  return ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * worldSize
}
const middle = northing(38.3)
function Relief() {
  const svg = useRef<SVGSVGElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    // SVG images do not support native lazy loading. Keep the pins and the
    // layout in place, and only fetch the tiles as the figure approaches.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '300px' },
    )
    observer.observe(svg.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <svg
      ref={svg}
      className="letter-relief"
      aria-hidden="true"
      viewBox={[west, middle - mapWidth / 2, mapWidth, mapWidth].join(' ')}
    >
      {visible &&
        [10, 11, 12, 13].flatMap((x) =>
          [5, 6, 7].map((y) => (
            <image
              key={x + '/' + y}
              href={import.meta.env.BASE_URL + 'images/terrain/4/' + x + '/' + y + '.webp'}
              x={x * tileSize}
              y={y * tileSize}
              width={tileSize + 0.25}
              height={tileSize + 0.25}
            />
          )),
        )}
    </svg>
  )
}
export default function SogdianLetter() {
  const name = useId()
  const [layer, setLayer] = useState<LetterLayer>('paper')
  const [selected, setSelected] = useState<string>('samarkand')
  const places = letterPlaces.filter((place) => place.layer === layer)
  const place = places.find((place) => place.id === selected) ?? places[0]
  function changeLayer(value: LetterLayer) {
    setLayer(value)
    setSelected(value === 'paper' ? 'samarkand' : 'luoyang')
  }
  return (
    <div className="sogdian-letter">
      <header className="letter-catalog">
        <strong>粟特古信札 · 第 2 号</strong>
        <span>大英图书馆　Or.8212/95</span>
      </header>
      <fieldset className="letter-layers">
        <legend>按材料看地名</legend>
        {letterLayers.map((option) => (
          <label key={option.id}>
            <input
              type="radio"
              name={name}
              checked={option.id === layer}
              onChange={() => changeLayer(option.id)}
            />
            <span>{option.title}</span>
          </label>
        ))}
      </fieldset>
      <figure className="letter-chart">
        <div className="letter-map" role="group" aria-label="粟特古信札地名图">
          <Relief />
          {places.map((point) => {
            const [lon, lat] = point.coordinates
            const x = ((((lon + 180) / 360) * worldSize - west) / mapWidth) * 100
            const y = ((northing(lat) - middle) / mapWidth) * 100
            return (
              <button
                key={point.id}
                type="button"
                className="letter-pin"
                data-place={point.id}
                style={{ left: x + '%', top: 'calc(50% + ' + y + 'cqw)' }}
                aria-pressed={point.id === place.id}
                onClick={() => setSelected(point.id)}
              >
                <span>{point.name}</span>
              </button>
            )
          })}
          <small className="letter-credit">现代地形 · Natural Earth</small>
        </div>
        <figcaption>{letterLayers.find((option) => option.id === layer)?.note}</figcaption>
      </figure>
      <div className="letter-note" role="status" aria-atomic="true">
        <small>{place.source}</small>
        <h4>{place.name}</h4>
        <p>{place.note}</p>
      </div>
      <footer className="letter-sources">
        <span>据英译与馆藏记录整理</span>
        <a href={letterCollection} target="_blank" rel="noreferrer">
          馆藏原件
        </a>
        <a href={letterTranslation} target="_blank" rel="noreferrer">
          第 2 号信英译
        </a>
        <a href={letterContext} target="_blank" rel="noreferrer">
          译者考释
        </a>
      </footer>
    </div>
  )
}
