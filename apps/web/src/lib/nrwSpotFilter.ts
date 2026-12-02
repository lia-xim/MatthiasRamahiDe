export type NrwSpotRegion = 'duesseldorf' | 'ruhrgebiet' | 'bergisches-umland'
export type NrwSpotStyle = 'industrie' | 'architektur' | 'urban' | 'natur'
export type NrwSpotClearance = 'entspannt' | 'pruefen'
export type NrwSpotLight = 'blaue-stunde' | 'goldene-stunde' | 'bewoelkt-flexibel'
export type NrwSpotExperience = 'shooting' | 'scouted'

export type NrwSpotFilterState = {
  region: 'all' | NrwSpotRegion
  style: 'all' | NrwSpotStyle
  clearance: 'all' | NrwSpotClearance
  light: 'all' | NrwSpotLight
}

export type NrwSpotEntry = {
  id: string
  city: string
  spotName: string
  fullLabel: string
  look: string
  lightWindow: string
  access: string
  permit: string
  region: NrwSpotRegion
  regionLabel: string
  styles: NrwSpotStyle[]
  clearance: NrwSpotClearance
  clearanceLabel: string
  lightWindows: NrwSpotLight[]
  experience: NrwSpotExperience
  experienceLabel: string
}

export type SplitNrwSpotComparisonResult = {
  beforeTableMarkdown: string
  afterTableMarkdown: string
  spots: NrwSpotEntry[]
}

export const NRW_SPOT_FILTER_GROUPS = {
  region: {
    id: 'region',
    label: 'Region',
    options: [
      { value: 'all', label: 'Alle' },
      { value: 'duesseldorf', label: 'Düsseldorf' },
      { value: 'ruhrgebiet', label: 'Ruhrgebiet' },
      { value: 'bergisches-umland', label: 'Erkrath / Bergisches Umland' },
    ],
  },
  style: {
    id: 'style',
    label: 'Look / Stil',
    options: [
      { value: 'all', label: 'Alle' },
      { value: 'industrie', label: 'Industrie & Stahl' },
      { value: 'architektur', label: 'Architektur & Modern' },
      { value: 'urban', label: 'Urban & Stadt' },
      { value: 'natur', label: 'Natur & Wasser' },
    ],
  },
  clearance: {
    id: 'clearance',
    label: 'Bodenfreiheit (Tiefergelegt)',
    options: [
      { value: 'all', label: 'Alle' },
      { value: 'entspannt', label: 'Entspannt / eben' },
      { value: 'pruefen', label: 'Rampen / Kopfstein prüfen' },
    ],
  },
  light: {
    id: 'light',
    label: 'Lichtfenster',
    options: [
      { value: 'all', label: 'Alle' },
      { value: 'blaue-stunde', label: 'Blaue Stunde / Nacht' },
      { value: 'goldene-stunde', label: 'Goldene Stunde / Sonnenuntergang' },
      { value: 'bewoelkt-flexibel', label: 'Bewölkt / Flexibel' },
    ],
  },
} as const

type SpotMetadata = {
  region: NrwSpotRegion
  styles: NrwSpotStyle[]
  clearance: NrwSpotClearance
  lightWindows: NrwSpotLight[]
  experience: NrwSpotExperience
}

const REGION_LABELS: Record<NrwSpotRegion, string> = {
  duesseldorf: 'Düsseldorf',
  ruhrgebiet: 'Ruhrgebiet',
  'bergisches-umland': 'Erkrath / Umland',
}

const CLEARANCE_LABELS: Record<NrwSpotClearance, string> = {
  entspannt: 'Eben / entspannt',
  pruefen: 'Untergrund / Einfahrt prüfen',
}

const EXPERIENCE_LABELS: Record<NrwSpotExperience, string> = {
  shooting: 'Eigenes Shooting',
  scouted: 'Für Planung gescoutet',
}

/**
 * Verified taxonomy derived strictly from the 10 spots and experience notes
 * inside `apps/web/content/journal-posts/fotospots-autos-nrw.json`.
 */
const VERIFIED_SPOT_METADATA: Record<string, SpotMetadata> = {
  'duesseldorf-medienhafen-hyatt-am-hafenbecken': {
    region: 'duesseldorf',
    styles: ['architektur', 'urban'],
    clearance: 'pruefen',
    lightWindows: ['goldene-stunde', 'blaue-stunde'],
    experience: 'shooting',
  },
  'duesseldorf-rheinufer-rheinkniebruecke': {
    region: 'duesseldorf',
    styles: ['architektur', 'urban', 'natur'],
    clearance: 'pruefen',
    lightWindows: ['goldene-stunde', 'blaue-stunde'],
    experience: 'shooting',
  },
  'duesseldorf-koenigsallee': {
    region: 'duesseldorf',
    styles: ['urban'],
    clearance: 'entspannt',
    lightWindows: ['goldene-stunde', 'bewoelkt-flexibel'],
    experience: 'scouted',
  },
  'duesseldorf-reisholz-industrie-sued': {
    region: 'duesseldorf',
    styles: ['industrie'],
    clearance: 'pruefen',
    lightWindows: ['goldene-stunde', 'bewoelkt-flexibel'],
    experience: 'scouted',
  },
  'erkrath-neandertal-duessel-auen': {
    region: 'bergisches-umland',
    styles: ['natur'],
    clearance: 'pruefen',
    lightWindows: ['goldene-stunde', 'bewoelkt-flexibel'],
    experience: 'shooting',
  },
  'bochum-jahrhunderthalle-westpark': {
    region: 'ruhrgebiet',
    styles: ['industrie'],
    clearance: 'entspannt',
    lightWindows: ['goldene-stunde', 'blaue-stunde'],
    experience: 'scouted',
  },
  'bochum-kemnader-see': {
    region: 'ruhrgebiet',
    styles: ['natur'],
    clearance: 'entspannt',
    lightWindows: ['goldene-stunde', 'bewoelkt-flexibel'],
    experience: 'scouted',
  },
  'dortmund-phoenix-west-phoenix-see': {
    region: 'ruhrgebiet',
    styles: ['industrie', 'architektur'],
    clearance: 'pruefen',
    lightWindows: ['goldene-stunde', 'blaue-stunde'],
    experience: 'scouted',
  },
  'essen-zeche-zollverein': {
    region: 'ruhrgebiet',
    styles: ['industrie'],
    clearance: 'entspannt',
    lightWindows: ['goldene-stunde', 'blaue-stunde'],
    experience: 'shooting',
  },
  'duisburg-landschaftspark-nord': {
    region: 'ruhrgebiet',
    styles: ['industrie'],
    clearance: 'entspannt',
    lightWindows: ['blaue-stunde'],
    experience: 'scouted',
  },
}

const tableSeparatorPattern = /^\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/

function slugifySpotId(value: string): string {
  return value
    .replaceAll('ä', 'ae')
    .replaceAll('ö', 'oe')
    .replaceAll('ü', 'ue')
    .replaceAll('ß', 'ss')
    .replaceAll('Ä', 'ae')
    .replaceAll('Ö', 'oe')
    .replaceAll('Ü', 'ue')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function stripMarkdownBold(value: string): string {
  return value.replace(/\*\*([^\n]+?)\*\*/g, '$1').trim()
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim())
}

function isMarkdownTable(lines: string[]): boolean {
  if (lines.length < 3) return false
  if (!lines[0].includes('|') || !tableSeparatorPattern.test(lines[1])) return false
  return parseTableRow(lines[0]).length >= 5 && lines.slice(2).every((line) => line.includes('|'))
}

function deriveFallbackMetadata(
  city: string,
  look: string,
  lightWindow: string,
  access: string,
): SpotMetadata {
  const lowerCity = city.toLowerCase()
  const lowerLook = look.toLowerCase()
  const lowerLight = lightWindow.toLowerCase()
  const lowerAccess = access.toLowerCase()

  const region: NrwSpotRegion = lowerCity.includes('düsseldorf')
    ? 'duesseldorf'
    : lowerCity.includes('erkrath')
      ? 'bergisches-umland'
      : 'ruhrgebiet'

  const styles: NrwSpotStyle[] = []
  if (/industrie|stahl|hochofen|ziegel|beton/.test(lowerLook)) styles.push('industrie')
  if (/glasfassad|klare linien|brückenlinie/.test(lowerLook)) styles.push('architektur')
  if (/großstadt|fassaden/.test(lowerLook)) styles.push('urban')
  if (/natur|wasser|ufer|talhänge|grün/.test(lowerLook)) styles.push('natur')
  if (styles.length === 0) styles.push('urban')

  const clearance: NrwSpotClearance = /poller|enge einfahrt|kopfstein|bordstein|uneben|schwellen|schotter|tiefe[rn]? front|baustellen/.test(
    lowerAccess,
  )
    ? 'pruefen'
    : 'entspannt'

  const lightWindows: NrwSpotLight[] = []
  if (/blaue stunde|dämmerung|nacht/.test(lowerLight)) lightWindows.push('blaue-stunde')
  if (/goldene stunde|sonnenuntergang|nachmittag|abendlicht/.test(lowerLight)) lightWindows.push('goldene-stunde')
  if (/bedeckt|diffus|morgen/.test(lowerLight)) lightWindows.push('bewoelkt-flexibel')
  if (lightWindows.length === 0) lightWindows.push('goldene-stunde')

  return {
    region,
    styles,
    clearance,
    lightWindows,
    experience: 'scouted',
  }
}

export function splitNrwSpotComparisonBlock(body?: string): SplitNrwSpotComparisonResult | null {
  if (!body) return null

  const paragraphs = body
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)

  const tableIndex = paragraphs.findIndex((paragraph) => {
    const lines = paragraph
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
    return isMarkdownTable(lines)
  })

  if (tableIndex === -1) return null

  const tableLines = paragraphs[tableIndex]
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  const spots: NrwSpotEntry[] = tableLines.slice(2).map((line) => {
    const [rawSpot = '', rawLook = '', rawLight = '', rawAccess = '', rawPermit = ''] = parseTableRow(line)
    const fullLabel = stripMarkdownBold(rawSpot)
    const [rawCity = '', ...restName] = fullLabel.split('·').map((part) => part.trim())
    const city = rawCity || 'NRW'
    const spotName = restName.length > 0 ? restName.join(' · ') : fullLabel
    const look = stripMarkdownBold(rawLook)
    const lightWindow = stripMarkdownBold(rawLight)
    const access = stripMarkdownBold(rawAccess)
    const permit = stripMarkdownBold(rawPermit)
    const id = slugifySpotId(fullLabel)
    const meta = VERIFIED_SPOT_METADATA[id] || deriveFallbackMetadata(city, look, lightWindow, access)

    return {
      id,
      city,
      spotName,
      fullLabel,
      look,
      lightWindow,
      access,
      permit,
      region: meta.region,
      regionLabel: REGION_LABELS[meta.region],
      styles: meta.styles,
      clearance: meta.clearance,
      clearanceLabel: CLEARANCE_LABELS[meta.clearance],
      lightWindows: meta.lightWindows,
      experience: meta.experience,
      experienceLabel: EXPERIENCE_LABELS[meta.experience],
    }
  })

  if (spots.length === 0) return null

  return {
    beforeTableMarkdown: paragraphs.slice(0, tableIndex).join('\n\n'),
    afterTableMarkdown: paragraphs.slice(tableIndex + 1).join('\n\n'),
    spots,
  }
}

export function matchesSpotFilters(spot: NrwSpotEntry, filters: NrwSpotFilterState): boolean {
  if (filters.region !== 'all' && spot.region !== filters.region) return false
  if (filters.style !== 'all' && !spot.styles.includes(filters.style)) return false
  if (filters.clearance !== 'all' && spot.clearance !== filters.clearance) return false
  if (filters.light !== 'all' && !spot.lightWindows.includes(filters.light)) return false
  return true
}
