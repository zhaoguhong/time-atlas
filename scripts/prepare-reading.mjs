import { prepareTrackPreviews } from './track-previews.mjs'
import { buildReadingRoutes } from './reading-routes.mjs'
import { createHash } from 'node:crypto'
import { constants } from 'node:fs'
import {
  copyFile,
  lstat,
  mkdir,
  readFile,
  readdir,
  writeFile,
  rename,
  unlink,
} from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
function readingId(id) {
  return /^[a-zA-Z0-9_-]+$/.test(id) ? id : `record-${sha256(id)}`
}

// Dense columns retain explicit nulls (including unknown life dates). Sparse columns
// distinguish absent properties from explicit nulls without repeating every field name.
export function compactColumns(records) {
  const fields = [...new Set(records.flatMap(Object.keys))]
  return Object.fromEntries(
    fields.map((field) => {
      const values = records.map((record) => record[field] ?? null)
      const dense = records.every((record) => record[field] !== undefined)
      const nulls = records.flatMap((record, index) => (record[field] === null ? [index] : []))
      const plain = dense ? values : { values, ...(nulls.length ? { nulls } : {}) }
      // Intern repeated evidence notes and labels, never numbers or mutable objects.
      const present = values.filter((value) => value !== null)
      if (present.length < 64 || !present.every((value) => typeof value === 'string'))
        return [field, plain]
      const dictionary = [...new Set(present)]
      if (dictionary.length * 2 > present.length) return [field, plain]
      const indices = new Map(dictionary.map((value, i) => [value, i]))
      return [
        field,
        {
          dictionary,
          values: values.map((value) => (value === null ? null : indices.get(value))),
          ...(nulls.length ? { nulls } : {}),
        },
      ]
    }),
  )
}

// Share the ordered ID lists with the route table. Keep the notes column separate
// so an intentionally empty map remains different from an omitted property.
export function compactEventLinks(records, eventIds, personIds) {
  const events = new Map(eventIds.map((id, index) => [id, index]))
  const people = new Map(personIds.map((id, index) => [id, index]))
  function indexOf(table, id) {
    const index = table.get(id)
    if (index === undefined) throw new Error('Unknown reading link: ' + id)
    return index
  }
  return records.map((record, i) => {
    const row = { ...record, people: record.people.map((id) => indexOf(people, id)) }
    if (record.peopleNotes !== undefined) {
      const notes = record.peopleNotes
      if (Object.keys(notes).some((id) => !record.people.includes(id)))
        throw new Error('Unlinked person note for event: ' + eventIds[i])
      row.peopleNotes = record.people.map((id) => (Object.hasOwn(notes, id) ? notes[id] : null))
    }
    if (record.relatedEvents !== undefined) {
      row.relatedEvents = record.relatedEvents.map(({ id, label, note }) => [
        indexOf(events, id),
        label,
        note,
      ])
    }
    return row
  })
}

async function localDirectory(base, parts) {
  let directory = base
  for (const part of parts) {
    directory = resolve(directory, part)
    await mkdir(directory).catch((error) => {
      if (error.code !== 'EEXIST') throw error
    })
    const stat = await lstat(directory)
    if (!stat.isDirectory() || stat.isSymbolicLink()) {
      throw new Error(`Reading output must be a local directory: ${directory}`)
    }
  }
  return directory
}

export async function archiveUnusedReading(base, activePaths) {
  let archived = 0
  for (const kind of ['events', 'people']) {
    const directory = await localDirectory(base, ['public', 'data', 'reading', kind])
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const relative = `data/reading/${kind}/${entry.name}`
      if (
        !entry.isFile() ||
        !/^[a-zA-Z0-9_-]+-[a-f0-9]{16}\.json$/.test(entry.name) ||
        activePaths.has(relative)
      )
        continue
      const source = resolve(directory, entry.name)
      const bytes = await readFile(source)
      let record
      try {
        record = JSON.parse(bytes.toString('utf8'))
      } catch {
        continue
      }
      // Only move verifiably generated articles; leave unrelated or damaged files alone.
      if (
        typeof record?.id !== 'string' ||
        !Array.isArray(record.sources) ||
        entry.name !== `${readingId(record.id)}-${sha256(bytes).slice(0, 16)}.json`
      )
        continue
      const archive = await localDirectory(base, ['.cache', 'reading-archives', kind])
      const destination = resolve(archive, entry.name)
      try {
        await copyFile(source, destination, constants.COPYFILE_EXCL)
      } catch (error) {
        if (error.code !== 'EEXIST') throw error
        const stat = await lstat(destination)
        if (
          !stat.isFile() ||
          stat.isSymbolicLink() ||
          !(await readFile(destination)).equals(bytes)
        ) {
          throw new Error(`Refusing to replace an existing reading archive: ${destination}`)
        }
      }
      await unlink(source)
      archived += 1
    }
  }
  return archived
}
async function writeChanged(path, text) {
  if ((await readFile(path, 'utf8').catch(() => null)) === text) return
  await mkdir(resolve(path, '..'), { recursive: true })
  const temporary = `${path}.${process.pid}.tmp`
  await writeFile(temporary, text)
  await rename(temporary, path)
}
async function prepareReading({ catalogOnly }) {
  const server = await createServer({
    root,
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    logLevel: 'error',
  })
  try {
    // Keep full dossiers and datasets in the lazy HistoryLab module.
    const { historyLabs, porcelainLab } = await server.ssrLoadModule('/src/data/history-labs.ts')
    const summaries = [...historyLabs, porcelainLab].map(
      ({ topicId, heading, title, prompt, fallback }) => ({
        topicId,
        heading,
        title,
        prompt,
        fallback,
      }),
    )
    await writeChanged(
      resolve(root, 'src/data/generated/lab-summaries.json'),
      JSON.stringify(summaries),
    )
    const { events, people } = await server.ssrLoadModule('/src/data/content.ts')
    const { dynasties } = await server.ssrLoadModule('/src/data/dynasties.ts')
    const { worldPolities } = await server.ssrLoadModule('/src/data/world-polities.ts')
    // Keep the archive dates, labels, summaries and citations available offline
    // once the atlas opens. Fetch the longer introductions only on demand.
    const polityText = new Map()
    function preview({ context, sections, ...summary }) {
      if (polityText.has(summary.id)) throw new Error('Repeated archive ID: ' + summary.id)
      polityText.set(summary.id, { context, sections })
      return summary
    }
    await writeChanged(
      resolve(root, 'src/data/generated/polity-catalog.json'),
      JSON.stringify({
        dynasties: dynasties.map(preview),
        worldPolities: worldPolities.map(preview),
      }),
    )
    await writeChanged(
      resolve(root, 'src/data/generated/polity-reading.json'),
      JSON.stringify(Object.fromEntries(polityText)),
    )
    const { places, eventAtPlace } = await server.ssrLoadModule('/src/lib/exploration.ts')
    const routes = buildReadingRoutes(events, people, dynasties, worldPolities, places)
    await writeChanged(
      resolve(root, 'src/data/generated/reading-routes.json'),
      JSON.stringify(routes),
    )
    // The browser shares one ordered set of IDs between routes and catalog columns.
    // Most event slugs are suffixes of the ID. Keep every other slug verbatim.
    const eventIds = events.map(({ id }) => id)
    const personIds = people.map(({ id }) => id)
    const order = sha256(JSON.stringify([eventIds, personIds]))
    await writeChanged(
      resolve(root, 'src/data/generated/reading-links.json'),
      JSON.stringify({
        order,
        eventIds,
        personIds,
        events: eventIds.map((id) => {
          const slug = routes.events[id]
          return id.endsWith(slug) ? id.length - slug.length : slug
        }),
        people: personIds.map((id) => routes.people[id]),
        dynasties: routes.dynasties,
        polities: routes.polities,
        places: routes.places,
      }),
    )
    const { journeyByPerson } = await server.ssrLoadModule('/src/data/journeys.ts')
    const trackPeople = people
      .filter((person) => journeyByPerson.has(person.id))
      .map((person) => ({
        id: person.id,
        name: person.name,
        aliases: [...new Set([person.courtesy, ...(person.aliases ?? [])].filter(Boolean))],
        slug: routes.people[person.id],
      }))
    await writeChanged(
      resolve(root, 'src/data/generated/track-people.json'),
      JSON.stringify(trackPeople),
    )
    await prepareTrackPreviews(root, server, writeChanged)
    const { trackSearchDirectory } = await server.ssrLoadModule('/src/lib/track-atlas.ts')
    await writeChanged(
      resolve(root, 'src/data/generated/track-search.json'),
      JSON.stringify(trackSearchDirectory()),
    )
    const catalog = { events: [], people: [] }
    const hashes = { order, events: [], people: [], fileIds: {} }
    const activePaths = new Set()
    for (const [kind, records] of Object.entries({ events, people })) {
      for (const record of records) {
        const text = JSON.stringify(record)
        const hash = sha256(text).slice(0, 16)
        // Preserve source IDs and shared URLs while publishing ASCII filenames.
        const fileId = readingId(record.id)
        const readingPath = `data/reading/${kind}/${fileId}-${hash}.json`
        if (!catalogOnly) {
          await writeChanged(resolve(root, 'public', readingPath), text)
          activePaths.add(readingPath)
        }
        hashes[kind].push(hash)
        if (fileId !== record.id) hashes.fileIds[record.id] = fileId
        const index = { ...record }
        delete index.id
        delete index.sources
        delete index.roleSources
        if (kind === 'events') {
          delete index.background
          delete index.impact
          delete index.details
          delete index.narrative
        } else {
          index.biographyLength = record.biography.length
          delete index.biography
        }
        catalog[kind].push(index)
      }
    }
    // Each aggregate reader needs only its own events. Keep the event ID on
    // every citation list so readers can reject a partial or unrelated response.
    const { profiles, periodCourses } = await server.ssrLoadModule('/src/data/learning.ts')
    const { periods } = await server.ssrLoadModule('/src/data/periods.ts')
    const { eventsInPeriod, modernReadingPeriod } =
      await server.ssrLoadModule('/src/lib/history.ts')
    const citations = new Map(events.map((event) => [event.id, event.sources]))
    const sourceFiles = {}
    async function writeSources(key, ids) {
      if (!ids.length) return
      const text = JSON.stringify(
        Object.fromEntries(
          ids.map((id) => {
            if (!citations.has(id)) throw new Error(`Unknown event in ${key}: ${id}`)
            return [id, citations.get(id)]
          }),
        ),
      )
      const hash = sha256(text).slice(0, 16)
      await writeChanged(
        resolve(root, 'public/data/reading-sources', `reading-sources-${hash}.json`),
        text,
      )
      sourceFiles[key] = hash
    }
    for (const place of places) {
      const related = events.filter((event) => eventAtPlace(event, place))
      await writeSources(
        `place-${place.id}`,
        related.map((event) => event.id),
      )
    }
    for (const period of [...periods, modernReadingPeriod]) {
      const steps =
        profiles[period.id]?.steps ?? eventsInPeriod(events, period.from).map((event) => event.id)
      await writeSources(`period-${period.id}`, steps)
    }
    await writeChanged(
      resolve(root, 'src/data/generated/reading-sources.json'),
      JSON.stringify(sourceFiles),
    )
    await writeChanged(
      resolve(root, 'src/data/generated/reading-hashes.json'),
      JSON.stringify(hashes),
    )
    await writeChanged(
      resolve(root, 'src/data/generated/reading-catalog.json'),
      JSON.stringify({
        order,
        events: compactColumns(compactEventLinks(catalog.events, eventIds, personIds)),
        people: compactColumns(catalog.people),
      }),
    )
    // Resolve authoring-time merges once. The atlas needs the directory and saved
    // guide memberships; each complete essay is served on its own reading page.
    const { readingArticles, articleGuides, articleTourCatalog } =
      await server.ssrLoadModule('/src/data/articles.ts')
    const { topicTours } = await server.ssrLoadModule('/src/data/topics.ts')
    const { compileStoryReadings } = await server.ssrLoadModule('/src/data/story-readings.ts')
    await writeChanged(
      resolve(root, 'src/data/generated/story-readings.json'),
      JSON.stringify(compileStoryReadings(readingArticles)),
    )
    // Keep navigation and reading progress synchronous. Only an active map
    // chapter needs its commentary, keyed by guide and checked against steps.
    const guides = articleGuides.map(
      ({ article, introduction, conclusion, sources, chapters, ...guide }) => {
        if (
          chapters?.length !== guide.steps.length ||
          !guide.steps.every((eventId, step) => chapters[step].eventId === eventId)
        )
          throw new Error('Mismatched map guide chapters: ' + guide.id)
        return { ...guide, hasChapters: true }
      },
    )
    await writeChanged(
      resolve(root, 'src/data/generated/topic-chapters.json'),
      JSON.stringify(Object.fromEntries(articleGuides.map(({ id, chapters }) => [id, chapters]))),
    )
    const { topicReadingStats } = await server.ssrLoadModule('/src/lib/topic-directory.ts')
    const { activityByTopic } = await server.ssrLoadModule('/src/data/article-activities.ts')
    const directory = readingArticles.map((topic) => ({
      id: topic.id,
      name: topic.name,
      description: topic.description,
      question: topic.question,
      directorySection: topic.directorySection,
      subject: topic.subject,
      color: topic.color,
      icon: topic.icon,
      cover: topic.cover,
      routeIds: topic.routeIds,
      guideId: topic.guideId,
      relatedEventIds: topic.relatedEventIds,
      mapOverview: topic.mapOverview,
      hasActivity: activityByTopic.has(topic.id),
      searchTerms: topic.searchTerms,
      storyTerms: topic.storyTerms,
      storyScenes: topic.storyScenes,
      searchSections: topic.searchSections,
      readingStats: topicReadingStats(topic),
    }))
    let articleJson = JSON.stringify({
      readingArticles: directory,
      articleGuides: guides,
      legacyTours: articleTourCatalog
        .filter((t) => !guides.some((g) => g.id === t.id))
        .map(({ id, name, steps }) => ({ id, name, steps })),
      legacyTourSteps: topicTours.map(({ id, steps }) => ({ id, steps })),
    })
    for (const asset of new Set(
      [...articleJson.matchAll(/"(\/src\/assets\/[^"?]+\.svg)"/g)].map((m) => m[1]),
    )) {
      const svg = await readFile(resolve(root, asset.slice(1)), 'utf8')
      articleJson = articleJson.replaceAll(
        JSON.stringify(asset),
        JSON.stringify(`data:image/svg+xml,${encodeURIComponent(svg)}`),
      )
    }
    await writeChanged(resolve(root, 'src/data/generated/article-runtime.json'), articleJson)
    // The static reader and the atlas use identical, pre-resolved destinations.
    const { questionRoutes } = await server.ssrLoadModule('/src/lib/archive-index.ts')
    const { readingQuestions } = await server.ssrLoadModule('/src/data/reading-questions.ts')
    const paths = Object.entries(questionRoutes('')).map(([id, { steps }]) => [
      id,
      { title: readingQuestions[id].title, steps: steps.map(([label, href]) => ({ label, href })) },
    ])
    await writeChanged(
      resolve(root, 'src/data/generated/question-routes.json'),
      JSON.stringify(Object.fromEntries(paths)),
    )
    // Independent topic pages share the same guide memberships for migrating reading progress.
    const topicGuides = [...articleTourCatalog, ...periodCourses].map(({ id, name, steps }) => ({
      id,
      name,
      steps,
    }))
    await writeChanged(
      resolve(root, 'src/data/generated/topic-guides.json'),
      JSON.stringify(topicGuides),
    )
    // Publish both indexes only after all active articles exist, then retain obsolete
    // versions outside public so incremental builds cannot distribute old prose.
    if (catalogOnly) {
      console.log(`Reading catalog ready: ${events.length} events and ${people.length} people.`)
      return
    }
    const archived = await archiveUnusedReading(root, activePaths)
    console.log(
      `Reading ready: ${events.length} events and ${people.length} people; ${archived} previous articles archived.`,
    )
  } finally {
    await server.close()
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await prepareReading({ catalogOnly: process.argv.includes('--catalog-only') })
}
