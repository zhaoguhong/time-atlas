# Third-party data attribution

Project-owned software and development documentation are licensed under [MIT](LICENSE). Project-owned original historical reading text is licensed under [CC BY 4.0](LICENSES/CC-BY-4.0.txt), as scoped in [LICENSE-CONTENT.md](LICENSE-CONTENT.md). These grants do not replace the licenses or rights of the third-party materials listed below.

## Cliopatria / Seshat

Historical territory layers are adapted from **Cliopatria**, part of the **Seshat Global History Databank**. Credits include dataset editors **Ed Chalstrey, James Bennett and Erin Mutch**, and the project contributors.

- Project: <https://github.com/Seshat-Global-History-Databank/cliopatria>
- Source revision: `5f433377139a6eeaeacbdc894b70f8805b72c8b5`
- Original license notice: <https://github.com/Seshat-Global-History-Databank/cliopatria/blob/5f433377139a6eeaeacbdc894b70f8805b72c8b5/LICENSE.md>
- License: [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)
- Dataset archive and initial creator credits: <https://zenodo.org/records/13363121>
- Methods paper: <https://doi.org/10.1038/s41597-025-04516-9>

Time Atlas modifies the data by retaining POLITY records in the supported dates, repairing invalid geometry where needed, clipping only the Mercator polar limits, simplifying global geometry at different tolerances inside and outside the China-neighbor detail region, rounding coordinates, adding display labels and colors, and splitting data into period archives and 20-year runtime slices. Original polity names and temporal intervals are retained in the derived records. The [data guide](docs/data.md#地图展示与来源纠偏) and relevant polity details document additional display filtering and name adjustments. These adaptations are by Time Atlas and do not imply endorsement by the original creators.

The license applies to the historical map data and its adaptations. It is not a blanket license for all application source code or referenced works.

Historical map names use reviewed Chinese terminology, including [Wikidata structured labels (CC0)](https://www.wikidata.org/wiki/Wikidata:Licensing). [The name catalog](data/map-names.zh.json) identifies the consulted revisions, Chinese-language article titles and other references. The [request manifest](data/research/map-name-requests.json) records the API lookups. Only names and source metadata are distributed.

## Natural Earth

Made with **Natural Earth**. Primary authors **Tom Patterson and Nathaniel Vaughn Kelso**, and contributors.

- Project: <https://www.naturalearthdata.com/>
- Terms: <https://www.naturalearthdata.com/about/terms-of-use/>
- Source: <https://github.com/nvkelso/natural-earth-vector>
- Source revision: `ca96624a56bd078437bca8184e78163e5039ad19`
- Layers: `ne_50m_land`, `ne_50m_lakes`, `ne_50m_rivers_lake_centerlines`, `ne_10m_land`, `ne_10m_rivers_lake_centerlines`

Natural Earth map data is in the public domain. Time Atlas simplifies the global land and water layers and extracts the main islands of Taiwan and Hainan and selected Penghu land polygons from the 1:10m land layer. These layers provide present-day physical geography for reference.

The Yuan grain transport lesson uses a regional SVG of the modern Bohai coastline. Run `python scripts/build-grain-lesson-coast.py` with Shapely 2 and the cached `ne_10m_land.geojson` from the locked revision above to reproduce it.

Silk Road maps also use Natural Earth’s public-domain [Cross-blended Hypsometric Tints with Shaded Relief and Water](https://www.naturalearthdata.com/downloads/10m-cross-blend-hypso/10m-cross-blended-hypso-with-shaded-relief-and-water/). Time Atlas reprojects this raster to Web Mercator, resamples it and encodes local WebP tiles. Selected Chinese landform labels are placed at representative points from `ne_10m_geography_regions_polys` at the vector revision above.

The interactive stories use the same Natural Earth relief tiles and simplified modern river lines derived from the 1:10m river layer. The latter is pinned in [the source lock](data/sources.lock.json).

## Regional terrain and Qinling waypoints

SRTM terrain data courtesy of the U.S. Geological Survey. The terrain source is [Mapzen / Tilezen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) in Terrarium format. See the [source and zoom table](https://github.com/tilezen/joerd/blob/master/docs/data-sources.md), [attribution notes](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) and [checksums](data/expedition/terrain.lock.json). Time Atlas resamples the elevations, corrects isolated low outliers, adds hypsometric tints and shaded relief, and renders its own profile and route illustrations.

For the Guanzhong grain routes, the Hexi Corridor, Xiangyang, Sichuan and both scales of the north–south overview, see the [regional data and tile checksums](data/regions/) and [figure credits](public/images/topic-films/regions/sources.html). The regional meshes use Mapzen / Tilezen Terrarium tiles, including USGS SRTM and GMTED2010 and NOAA ETOPO1 data. The overview uses the Natural Earth 1:50m land layer for its coastline. Modern topography provides geographic context for the historical diagrams.

[Modern place coordinates](data/expedition/places.json) include [Wikidata structured data under CC0](https://www.wikidata.org/wiki/Wikidata:Licensing). The [illustration notes](public/images/topic-films/expedition/sources.html) explain the survey reference and the assumptions used for distances, depots and route geometry.

## Historical reading references

Editorial Chinese introductions of events, dynasties and people are project-authored drafts, including the individual backgrounds in `src/data/backgrounds.ts` and period learning guides in `src/data/learning.ts`. Reference links are supplied within each record in `src/data/content.ts`; they are not automatically imported article text. These drafts still require source-by-source historical review. Linked pages, editions, translations and images retain their respective rights. Reference-page images are not bundled unless separately catalogued and licensed, as with the Museum Open Access figures documented below.

The Silk Road theme uses UNESCO's [Silk Roads: the Routes Network of Chang'an–Tianshan Corridor](https://whc.unesco.org/en/list/1442/) as contextual reading. The route drawn by the application is a project-authored schematic connection of nodes, rather than a UNESCO map or an exact itinerary.

Person journeys now use separately curated, cited presence records in `src/data/journeys.ts`, rather than related event locations. Su Shi's chronology is referenced to the [Funiushan Cultural Research Center, Pingdingshan University](https://fns.pdsu.edu.cn/info/1062/1655.htm); Kangxi's to the [Palace Museum chronology](https://www.dpm.org.cn/court/lineage/226256.html); Zhuge Liang's to the public-domain original _Records of the Three Kingdoms_, chapter 35. Captions are project-authored factual summaries; no modern biography, illustration or map from those sites is copied into the published site. Arrows show the chronological order of selected records, omit intermediate travel, and do not reconstruct exact roads or continuous residence.

## Wikidata person facts

- Source and data access: <https://www.wikidata.org/wiki/Wikidata:Data_access>
- License: <https://www.wikidata.org/wiki/Wikidata:Licensing> — structured entity data is CC0.
- Snapshot: `data/people.sources.json`; individual references retain entity IDs and exact revision URLs.
- Browser data: `src/data/generated/people.json`; identities, aliases, basic descriptions/occupations and sufficiently precise dates.

Chinese Wikipedia's public API is used only to resolve entity identity, title conversion and redirects. No Wikipedia article prose is imported. Basic descriptions are derived from Wikidata's structured descriptions/occupation fields; richer introductions are independently written and referenced. Local raw responses and checksums support review and reproducibility; the browser uses bundled records and makes no third-party person API requests.

CBDB, Peking University's visualization platforms, TimeMapper, Journey and Su Shi Journey were inspected as research references. No CBDB standalone database, project code, original narrative text or media was copied into the app. The [CBDB academic database download](https://cbdb.hsites.harvard.edu/download-cbdb-standalone-database) is licensed under CC BY-NC-SA 4.0.

## Local research retention

The derived Cliopatria maps and Natural Earth layers are committed losslessly in `data/map-packs/`; compression does not change their licenses, attribution, coordinates or content. `npm run data:prepare` restores runtime layers under `public/data/` and full-period audit archives under `.cache/map-archives/`. SHA-256 checks cover both compressed packs and the exact original GeoJSON bytes. Audit archives are retained locally and in the packs, but are not duplicated in the static website.

Research queries and returned evidence are retained locally in the ignored `data/research/searches/` directory. Browser verification screenshots, logs and traces in `data/research/verification/` are also local-only; selected project screenshots are published separately in `docs/images/`. Reference responses and extracted text are kept in the ignored local directory `data/raw/research/`, with retrieval times, redirects, source revisions, checksums and request failures in `data/research/fetches.json`. Future request attempts are appended to `data/research/fetch-history.jsonl`; cache verification does not change the original retrieval time. Files predating exact timestamp logging are explicitly marked as such.

The website publishes project-authored summaries, source links and a metadata-only `research-index.json`, not downloaded reference article bodies. Local retention is for verification and does not grant redistribution rights. Chronas and MapLibre's route animation example were consulted for interface design; no Chronas code or assets were incorporated.

## Software dependencies

The GitHub repository links use the Octicons `mark-github` icon from [primer/octicons](https://github.com/primer/octicons/blob/1dafaa68a1cef892168aa0fe3d16f0b406715c15/icons/mark-github-16.svg), copyright © 2026 GitHub Inc., under [MIT](LICENSES/Octicons-MIT.txt). Its original path is retained in `src/components/GitHubIcon.tsx`; only the React wrapper, display size and inherited color are adapted.

React, Vite, TypeScript, MapLibre GL JS, Lucide, Playwright, Vitest, Prettier and Shapely remain subject to their respective upstream licenses. Installed package license files accompany the development dependencies; package versions are recorded in `package-lock.json` and `scripts/requirements.txt`.

## Topic illustrations from The Metropolitan Museum of Art

The topic covers and figures include Open Access photographs of public-domain objects from The Metropolitan Museum of Art. The Museum identifies these images as CC0 under its [Open Access policy](https://www.metmuseum.org/hubs/open-access). Each figure links to its object record and identifies the Museum; the Museum does not endorse this project.

[data/article-images.json](data/article-images.json) records each object ID, title, date, artist where known, museum credit line, object and image URLs, dimensions, SHA-256, and license. Files under `public/images/articles/met-*.jpg` preserve the Museum's web-large image bytes without editing; display scaling does not alter the files. These images remain CC0 and are not relicensed as project-authored content.

The other explanatory SVG figures are project-authored diagrams, not reproductions of historical objects or AI reconstructions. Their captions identify the illustrated relationship and limits.

## Topic films and full-size illustrations

Each public shot list identifies the source object or publication, creator where known, changes, and the applicable rights for the film and its images. See the [porcelain and Silk Road credits](public/images/topic-films/flagship/sources.html), [archive credits](public/images/topic-films/archive/sources.html), and [world history credits](public/images/topic-films/world/sources.html). The directory covers and shot thumbnails are resized derivatives of their corresponding frames and carry the same attribution and license. The Silk Road film incorporates Liuxingy's Qilian footage and is distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

The optional larger museum photographs retain their original framing. Object records, source image addresses and dimensions are listed in [the detail-image register](docs/article-image-details.md).

The porcelain workshop figure is a public-domain woodcut from Song Yingxing's _Tiangong Kaiwu_ (1637), scanned by Szilas. The 500-pixel Wikimedia preview is retained without alteration at `public/images/articles/tiangong-potters.jpg` (SHA-256 `541375aff74e95315ee34feaf56c651cc5561009424e0f648edf07264b296a54`). [Scan and rights statement](https://commons.wikimedia.org/wiki/File:Pottery_workshop_-_technology_from_the_time_of_the_Ming_dynasty.jpg).

The full-format pages accompanying the films retain the source images' composition. The [Diamond Sutra frontispiece, British Library Or.8210/P.2](https://commons.wikimedia.org/wiki/File:Jingangjing.jpg) and the [Qing abdication edict](https://commons.wikimedia.org/wiki/File:Qingtuiweizhaoshu.JPG) are public-domain reproductions. The [1801 Saint-Domingue constitution title page](https://commons.wikimedia.org/wiki/Special:Redirect/page/102749076) was scanned by Ambre Troizat and is distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). These images were converted to WebP.

## OpenCC 检索字表

繁简检索使用 opencc-js 1.4.2 随附的 opencc-data 单字字典，仅用于比较检索词。[字典来源](https://github.com/nk2028/opencc-data) · [Apache 2.0 许可](LICENSES/OpenCC-Apache-2.0.txt)
