import type { Source } from '../types'

// These spellings follow links in each work's Wikisource contents page. The
// catalogs use different padding widths; a generic three-digit URL caused 404s.
const widths: Record<string, number> = {
  史記: 3,
  漢書: 3,
  三國志: 2,
  晉書: 3,
  宋史: 3,
  元史: 3,
  隋書: 2,
  後漢書: 0,
  宋書: 0,
  魏書: 0,
  南齊書: 0,
  梁書: 2,
  陳書: 0,
  北齊書: 0,
  周書: 2,
  舊唐書: 0,
  明史: 0,
  金史: 0,
  清史稿: 0,
  舊五代史: 0,
  遼史: 0,
}

const wiki = 'https://zh.wikisource.org/wiki/'
// Wikisource mixes numbering systems even within a work. Only use the
// specific volumes checked against the contents and the linked texts.
// Full texts (全覽) are for citations to whole works, never to a volume.
const verifiedPaths = new Map([
  ['元氏長慶集/卷24', '元氏長慶集_(四庫全書本)/卷24'],
  ['唐六典/卷1', '唐六典/卷01'],
  ['唐六典/卷5', '唐六典/卷05'],
  ['唐律疏議/卷1', '唐律疏議/卷第一'],
  ['唐律疏議/卷10', '唐律疏議/卷第十'],
  ['圖畫見聞志/卷2', '圖畫見聞誌/卷二'],
  ['圖繪寶鑑/卷4', '圖繪寳鑑_(四庫全書本)/卷4'],
  ['圖繪寶鑑/卷5', '圖繪寳鑑_(四庫全書本)/卷5'],
  ['太平廣記/卷82', '太平廣記/卷第082'],
  ['太平廣記/卷419', '太平廣記/卷第419'],
  ['太平廣記/卷475', '太平廣記/卷第475'],
  ['太平廣記/卷484', '太平廣記/卷第484'],
  ['太平廣記/卷488', '太平廣記/卷第488'],
  ['宣和畫譜/卷6', '宣和畫譜/卷六'],
  ['宣和畫譜/卷11', '宣和畫譜/卷十一'],
  ['新儀象法要', '新儀象法要_(四庫全書本)/全覽'],
  ['新唐書/卷54', '新唐書/卷054'],
  ['昌黎先生集/卷12', '昌黎先生集/卷十二'],
  ['書斷/卷1', '書斷/卷上'],
  ['李賀歌詩編/卷1', '李賀歌詩編/卷第一'],
  ['東京夢華錄/卷1', '東京夢華錄/卷一'],
  ['松陵集', '松陵集_(四庫全書本)/全覽'],
  ['松雪齋集', '松雪齋集_(四庫全書本)/全覽'],
  ['柳河東集/卷29', '柳河東全集_(蔣之翹輯注)/卷29'],
  ['梧桐雨', '唐明皇秋夜梧桐雨'],
  ['樊川文集/卷1', '樊川文集_(四庫全書本)/卷01'],
  ['歷代名畫記/卷1', '歷代名畫記/卷第一'],
  ['歷代名畫記/卷3', '歷代名畫記/卷第三'],
  ['歷代名畫記/卷9', '歷代名畫記/卷第九'],
  ['歷代名畫記/卷10', '歷代名畫記/卷第十'],
  ['漢宮秋', '破幽夢孤雁漢宮秋'],
  ['白氏長慶集/卷3', '白氏長慶集/卷003'],
  ['石林燕語/卷8', '石林燕語/卷08'],
  ['續高僧傳/卷4', '續高僧傳/卷04'],
  ['茶經/卷1', '茶經/卷上'],
  ['蘆川歸來集', '蘆川歸來集_(四庫全書本)/全覽'],
  ['通典/卷15', '通典/卷015'],
  ['通典/卷21', '通典/卷021'],
  ['通典/卷34', '通典/卷034'],
  ['金石錄後序', '金石錄後序_(李清照)'],
])

export function bookUrl(name: string, volume = '') {
  if (!volume) return wiki + (verifiedPaths.get(name) ?? name)
  const match = volume.match(/^(\d+)(.*)$/)
  const normalized =
    match && name in widths
      ? `${String(Number(match[1])).padStart(widths[name], '0')}${match[2]}`
      : volume
  const path = `${name}/卷${normalized}`
  return wiki + (verifiedPaths.get(path) ?? path)
}
export function canonicalSource(source: Source): Source {
  if (source.url.startsWith(wiki)) {
    const path = verifiedPaths.get(source.url.slice(wiki.length))
    if (path) return { ...source, url: wiki + path }
  }
  if (source.url === 'https://zh.wikisource.org/wiki/中國同盟會革命方略')
    return {
      ...source,
      url: 'https://zh.wikisource.org/wiki/同盟會革命方略',
      note: '1908年的革命纲领，用于说明同盟会理念；1905年成立纪年另见成立史料。',
    }
  if (source.url === 'https://www.bl.uk/collection-items/the-diamond-sutra')
    return { ...source, url: 'https://idp.bl.uk/references/DiamondSutra/' }
  const match = source.url.match(/^https:\/\/zh.wikisource.org\/wiki\/([^/]+)\/卷(\d+.*)$/)
  if (!match) return source
  const volume = match[1] === '後漢書' && Number(match[2]) === 1 ? '1上' : match[2]
  return { ...source, url: bookUrl(match[1], volume) }
}
export function canonicalSources(sources: Source[]): Source[] {
  const unique = new Map<string, Source>()
  for (const original of sources) {
    const source = canonicalSource(original)
    const previous = unique.get(source.url)
    if (!previous) unique.set(source.url, { ...source })
    else {
      const notes = [...new Set([previous.note, source.note].filter(Boolean))]
      if (notes.length) previous.note = notes.join('；')
    }
  }
  return [...unique.values()]
}
