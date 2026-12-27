// Rebuild the small directory covers and shot selectors after replacing film artwork.
// Usage: node scripts/build-film-previews.mjs (Python 3 with Pillow on PATH).
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))
const vite = await createServer({
  root,
  server: { middlewareMode: true, ws: false },
  logLevel: 'error',
})
try {
  const { filmPreview, topicFilms } = await vite.ssrLoadModule('/src/data/topic-films.ts')
  const selected = process.argv.slice(2)
  for (const id of selected)
    if (!Object.hasOwn(topicFilms, id)) throw new Error('Unknown film ' + id)
  const frames = Object.entries(topicFilms)
    .filter(([id]) => !selected.length || selected.includes(id))
    .flatMap(([id, film]) =>
      film.shots.map((shot, index) => ({ ...shot, target: filmPreview(id, index) })),
    )
  const result = spawnSync(
    process.env.PYTHON || 'python3',
    [
      '-c',
      `
import json, sys
from pathlib import Path
from PIL import Image, ImageOps

for shot in json.load(sys.stdin):
    src = Path("public", shot["image"])
    target = Path("public", shot["target"])
    target.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as original:
        image = ImageOps.exif_transpose(original).convert("RGB")
        if shot.get("framing") == "contain":
            image.thumbnail((480,270), Image.Resampling.LANCZOS)
            poster = Image.new("RGB", (480,270), "#141613")
            poster.paste(image, ((480-image.width)//2, (270-image.height)//2))
        else:
            focus = shot.get("focus", "50% 50%").split()
            center = tuple(float(v.rstrip("%")) / 100 for v in focus)
            poster = ImageOps.fit(image, (480,270), method=Image.Resampling.LANCZOS, centering=center)
        poster.save(target, quality=81, method=6)
`,
    ],
    { cwd: root, input: JSON.stringify(frames), encoding: 'utf8' },
  )
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(result.stderr)
  console.log('Prepared ' + frames.length + ' film previews.')
} finally {
  await vite.close()
}
