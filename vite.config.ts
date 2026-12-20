import { createHash } from 'node:crypto'
import { constants, cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function developmentArchiveIndexes(): Plugin {
  return {
    name: 'time-atlas-development-indexes',
    apply: 'serve',
    async transformIndexHtml(html, context) {
      if (!context.server) return
      const path = (context.originalUrl ?? context.path).split(/[?#]/)[0]
      const match = path.match(
        /\/(directory|people|places|events|dynasties|polities)\/(?:index\.html)?$/,
      )
      if (!match) return
      const [{ archiveIndex }, { readerShell }] = await Promise.all([
        context.server.ssrLoadModule('/src/lib/archive-index.ts'),
        context.server.ssrLoadModule('/src/lib/static-reader-shell.ts'),
      ])
      const base = context.server.config.base
      const { title, body } = archiveIndex(match[1], base)
      const breadcrumbHtml = `<nav aria-label="当前位置"><a href="${base}">山河纪</a> › <span aria-current="page">${title}</span></nav>`
      return html
        .replace('<div id="root"></div>', () =>
          readerShell({ base, body, breadcrumbHtml, filter: match[1] !== 'directory' }),
        )
        .replace(/<title>.*?<\/title>/, `<title>${title} · 山河纪</title>`)
        .replace(/rel="canonical" href="[^"]+"/, `rel="canonical" href="${base}${match[1]}/"`)
    },
  }
}

function publishMaps(root: string, publicDir: string, dir: string, territoryOnly: boolean) {
  const generated = resolve(root, 'src/data/generated/map-windows/chunks.json')
  const chunks = JSON.parse(readFileSync(generated, 'utf8'))
  const provenancePath = resolve(dir, 'data/provenance.json')
  const provenance = JSON.parse(readFileSync(provenancePath, 'utf8'))
  if (territoryOnly) delete provenance.modernIslandLand
  provenance.chunkEncoding =
    'Time Atlas v1: shared rings, encoded polyline, longitude first, scale 10000'
  const published = new Set<string>()
  for (const epoch of provenance.epochs) {
    epoch.sourceChunks = epoch.chunks
    epoch.chunks = chunks[epoch.id]
    for (const { file, bytes, sha256 } of epoch.chunks) {
      if (published.has(file)) continue
      if (!/^[a-z-]+\/\d+(?:-\d+)?\.json$/.test(file)) throw new Error('Invalid map path')
      const data = readFileSync(resolve(publicDir, 'data/maps', file))
      if (bytes !== data.length || createHash('sha256').update(data).digest('hex') !== sha256)
        throw new Error('Map window checksum mismatch: ' + file)
      mkdirSync(resolve(dir, 'data/maps', file, '..'), { recursive: true })
      writeFileSync(resolve(dir, 'data/maps', file), data)
      published.add(file)
    }
  }
  writeFileSync(provenancePath, JSON.stringify(provenance) + '\n')
}

function copyPublicAssets(territoryOnly: boolean): Plugin {
  let publicDir: string
  let root: string
  return {
    name: 'time-atlas-public-assets',
    apply: 'build',
    configResolved(config) {
      publicDir = config.publicDir
      root = config.root
    },
    writeBundle({ dir }) {
      if (!dir || !publicDir || !existsSync(publicDir)) return
      // Production reads records from their generated HTML pages.
      const developmentRecords = resolve(publicDir, 'data/reading')
      const mapInputs = resolve(publicDir, 'data/maps')
      const sourceInputs = resolve(publicDir, 'data/reading-sources')
      const previewLand = resolve(publicDir, 'data/modern-island-land.geojson')
      cpSync(publicDir, dir, {
        recursive: true,
        // Share physical blocks where supported, while keeping separate files.
        mode: constants.COPYFILE_FICLONE,
        force: false,
        filter: (file) =>
          file !== developmentRecords &&
          file !== mapInputs &&
          file !== sourceInputs &&
          (!territoryOnly || file !== previewLand),
      })
      // A previous build may have left older citations in the development cache.
      const manifest = resolve(root, 'src/data/generated/reading-sources.json')
      const hashes: Record<string, string> = JSON.parse(readFileSync(manifest, 'utf8'))
      const output = resolve(dir, 'data/reading-sources')
      mkdirSync(output, { recursive: true })
      for (const hash of new Set(Object.values(hashes))) {
        if (!/^[a-f0-9]{16}$/.test(hash)) throw new Error('Invalid source index hash')
        const name = `reading-sources-${hash}.json`
        const data = readFileSync(resolve(sourceInputs, name))
        if (!createHash('sha256').update(data).digest('hex').startsWith(hash))
          throw new Error(`Stale source index: ${name}`)
        writeFileSync(resolve(output, name), data)
      }
      publishMaps(root, publicDir, dir, territoryOnly)
      if (territoryOnly) {
        const coveragePath = resolve(dir, 'data/coverage.json')
        const coverage = JSON.parse(readFileSync(coveragePath, 'utf8'))
        const catalogPath = resolve(root, 'src/data/generated/reading-catalog.json')
        const { people } = JSON.parse(readFileSync(catalogPath, 'utf8'))
        const { from, to } = coverage.territoryRange
        coverage.mapRange = coverage.territoryRange
        coverage.people.outsideMapRange = people.birth.filter(
          (birth: number | null, index: number) =>
            (people.death[index] !== null && people.death[index] < from) ||
            (birth !== null && birth > to),
        ).length
        writeFileSync(coveragePath, JSON.stringify(coverage, null, 2) + '\n')
      }
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), developmentArchiveIndexes(), copyPublicAssets(mode === 'public')],
  // Archived source HTML contains third-party scripts and is never an application entry.
  optimizeDeps: { entries: ['index.html'] },
  worker: { format: 'es' },
  build: {
    target: 'es2022',
    // Keep min/max-width media queries readable by older in-app browsers.
    cssTarget: ['chrome102', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
    chunkSizeWarningLimit: 900,
    copyPublicDir: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /[\/]node_modules[\/](?:react|react-dom|scheduler)[\/]/,
              includeDependenciesRecursively: false,
            },
          ],
        },
      },
    },
  },
}))
