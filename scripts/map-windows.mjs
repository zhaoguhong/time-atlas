import assert from 'node:assert/strict'
import { readFile, readdir, unlink } from 'node:fs/promises'
import { join } from 'node:path'
import { sha256, writeAtomic } from './map-packs.mjs'

// Encoded polyline, longitude first. The source already has at most four
// decimal places. Reject a change in precision instead of rounding it away.
function ordinate(value) {
  const integer = Math.round(value * 10000)
  if (!Number.isSafeInteger(integer) || !Object.is(integer / 10000, value) || Math.abs(value) > 180)
    throw new Error('Map coordinate is not exactly representable: ' + value)
  return integer
}

function delta(value) {
  let n = value < 0 ? ~(value << 1) : value << 1
  let text = ''
  while (n >= 32) {
    text += String.fromCharCode(95 + (n & 31))
    n >>>= 5
  }
  return text + String.fromCharCode(63 + n)
}

function encodeRing(points) {
  let x = 0,
    y = 0,
    text = ''
  for (const point of points) {
    if (point.length !== 2) throw new Error('Expected longitude and latitude')
    const a = ordinate(point[0]),
      b = ordinate(point[1])
    text += delta(a - x) + delta(b - y)
    x = a
    y = b
  }
  return text
}

export function packTerritories(features) {
  const rings = new Map()
  function ringId(points) {
    const ring = encodeRing(points)
    if (!rings.has(ring)) rings.set(ring, rings.size)
    return rings.get(ring)
  }
  const records = features.map(({ properties, geometry }) => [
    properties,
    geometry.type === 'Polygon'
      ? geometry.coordinates.map(ringId)
      : geometry.coordinates.map((polygon) => polygon.map(ringId)),
  ])
  return JSON.stringify({ version: 1, rings: [...rings.keys()], records })
}

async function writeChanged(file, text) {
  const existing = await readFile(file, 'utf8').catch((error) => {
    if (error.code !== 'ENOENT') throw error
  })
  if (existing !== text) await writeAtomic(file, text)
}

export async function prepareMapWindows(root, { toOrdinal, fromOrdinal }, unpackTerritories) {
  const input = join(root, 'public/data')
  const output = join(root, 'src/data/generated/map-windows')
  const { epochs } = JSON.parse(await readFile(join(input, 'provenance.json'), 'utf8'))
  const index = {}
  const chunks = {}
  const files = new Map()
  for (const epoch of epochs) {
    chunks[epoch.id] = []
    for (const chunk of epoch.chunks) {
      const key = chunk.file.replace(/\.geojson$/, '')
      const source = JSON.parse(await readFile(join(input, 'maps', chunk.file), 'utf8'))
      const span = chunk.bytes > 2 * 1024 * 1024 ? 5 : 20
      index[key] = []
      for (let start = toOrdinal(chunk.from); start <= toOrdinal(chunk.to); start += span) {
        const from = fromOrdinal(start),
          to = fromOrdinal(Math.min(start + span - 1, toOrdinal(chunk.to)))
        const features =
          span === 20
            ? source.features
            : source.features.filter(
                ({ properties }) => properties.from <= to && properties.to >= from,
              )
        const text = packTerritories(features)
        const hash = sha256(text)
        // Compare the browser's actual decoder with every source feature, including
        // properties, holes, duplicate geometries, source order and raw year zero.
        assert.deepStrictEqual(unpackTerritories(JSON.parse(text)), features, chunk.file)
        let file = files.get(hash)
        if (!file) {
          file = key + (span === 5 ? '-' + index[key].length : '') + '.json'
          await writeChanged(join(input, 'maps', file), text)
          files.set(hash, file)
        }
        index[key].push(file)
        chunks[epoch.id].push({
          file,
          from,
          to,
          records: features.length,
          bytes: Buffer.byteLength(text),
          sha256: hash,
        })
      }
    }
  }
  await writeChanged(join(output, 'index.json'), JSON.stringify(index))
  await writeChanged(join(output, 'chunks.json'), JSON.stringify(chunks))
  // Only superseded five-year build products from the original generator.
  for (const file of await readdir(output))
    if (/^[a-z-]+-[-\d]+\.json$/.test(file)) await unlink(join(output, file))
}
