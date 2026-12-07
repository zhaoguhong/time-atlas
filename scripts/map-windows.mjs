// Keep the verified source slices addressable. Dense windows for the canvas are
// derived from those same features, in source order, without rewriting geometry.
import { readFile, readdir, mkdir, unlink } from 'node:fs/promises'
import { join } from 'node:path'
import { writeAtomic } from './map-packs.mjs'

export async function prepareMapWindows(root, toOrdinal, fromOrdinal) {
  const input = join(root, 'public/data')
  const output = join(root, 'src/data/generated/map-windows')
  await mkdir(output, { recursive: true })
  const { epochs } = JSON.parse(await readFile(join(input, 'provenance.json'), 'utf8'))
  const active = new Set()
  for (const epoch of epochs) {
    for (const chunk of epoch.chunks) {
      if (chunk.bytes <= 2 * 1024 * 1024) continue
      const source = JSON.parse(await readFile(join(input, 'maps', chunk.file), 'utf8'))
      for (let start = toOrdinal(chunk.from); start <= toOrdinal(chunk.to); start += 5) {
        const from = fromOrdinal(start),
          to = fromOrdinal(Math.min(start + 4, toOrdinal(chunk.to)))
        const features = source.features.filter(
          ({ properties }) => properties.from <= to && properties.to >= from,
        )
        const file = epoch.id + '-' + from + '.json'
        active.add(file)
        const target = join(output, file)
        const bytes = JSON.stringify({ ...source, features })
        const existing = await readFile(target, 'utf8').catch((error) => {
          if (error.code !== 'ENOENT') throw error
        })
        if (existing !== bytes) await writeAtomic(target, bytes)
      }
    }
  }
  for (const file of await readdir(output))
    if (/^[a-z-]+-[-\d]+\.json$/.test(file) && !active.has(file)) await unlink(join(output, file))
}
