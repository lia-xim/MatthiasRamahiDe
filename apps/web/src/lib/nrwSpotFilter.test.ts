import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { matchesSpotFilters, splitNrwSpotComparisonBlock } from './nrwSpotFilter.ts'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const articlePath = path.resolve(currentDir, '../../content/journal-posts/fotospots-autos-nrw.json')
const articleDoc = JSON.parse(fs.readFileSync(articlePath, 'utf8')) as {
  blocks: Array<{ _template: string; headline?: string; body?: string }>
}

const comparisonBlock = articleDoc.blocks.find(
  (block) => block._template === 'textBlock' && block.headline?.includes('Praxis-Vergleich'),
)

test('parses all 10 verified NRW spots directly from fotospots-autos-nrw.json without losing surrounding copy', () => {
  assert.ok(comparisonBlock?.body, 'comparison textBlock should exist')
  const split = splitNrwSpotComparisonBlock(comparisonBlock.body)
  assert.ok(split, 'table should parse cleanly')
  assert.equal(split.spots.length, 10)
  assert.match(split.beforeTableMarkdown, /BMW Alpina B8/)
  assert.match(split.afterTableMarkdown, /Wichtig für alle Betreiberflächen/)

  const ids = split.spots.map((spot) => spot.id)
  assert.deepEqual(ids, [
    'duesseldorf-medienhafen-hyatt-am-hafenbecken',
    'duesseldorf-rheinufer-rheinkniebruecke',
    'duesseldorf-koenigsallee',
    'duesseldorf-reisholz-industrie-sued',
    'erkrath-neandertal-duessel-auen',
    'bochum-jahrhunderthalle-westpark',
    'bochum-kemnader-see',
    'dortmund-phoenix-west-phoenix-see',
    'essen-zeche-zollverein',
    'duisburg-landschaftspark-nord',
  ])

  const shootingSpots = split.spots.filter((spot) => spot.experience === 'shooting').map((spot) => spot.id)
  assert.deepEqual(shootingSpots, [
    'duesseldorf-medienhafen-hyatt-am-hafenbecken',
    'duesseldorf-rheinufer-rheinkniebruecke',
    'erkrath-neandertal-duessel-auen',
    'essen-zeche-zollverein',
  ])
})

test('filters NRW spots accurately across Region, Look, Bodenfreiheit, and Lichtfenster', () => {
  const split = splitNrwSpotComparisonBlock(comparisonBlock?.body)
  assert.ok(split)
  const { spots } = split

  const filter = (overrides: Partial<Parameters<typeof matchesSpotFilters>[1]>) =>
    spots.filter((spot) =>
      matchesSpotFilters(spot, {
        region: 'all',
        style: 'all',
        clearance: 'all',
        light: 'all',
        ...overrides,
      }),
    )

  assert.equal(filter({}).length, 10)
  assert.equal(filter({ region: 'duesseldorf' }).length, 4)
  assert.equal(filter({ region: 'ruhrgebiet' }).length, 5)
  assert.equal(filter({ region: 'bergisches-umland' }).length, 1)

  assert.equal(filter({ style: 'industrie' }).length, 5)
  assert.equal(filter({ style: 'architektur' }).length, 3)
  assert.equal(filter({ style: 'urban' }).length, 3)
  assert.equal(filter({ style: 'natur' }).length, 3)

  assert.equal(filter({ clearance: 'entspannt' }).length, 5)
  assert.equal(filter({ clearance: 'pruefen' }).length, 5)

  assert.equal(filter({ light: 'blaue-stunde' }).length, 6)
  assert.equal(filter({ light: 'goldene-stunde' }).length, 9)
  assert.equal(filter({ light: 'bewoelkt-flexibel' }).length, 4)

  // Combined multi-facet match
  assert.deepEqual(
    filter({ region: 'ruhrgebiet', style: 'industrie', clearance: 'entspannt', light: 'blaue-stunde' }).map((s) => s.id),
    [
      'bochum-jahrhunderthalle-westpark',
      'essen-zeche-zollverein',
      'duisburg-landschaftspark-nord',
    ],
  )

  // Empty combination (triggers empty state cleanly)
  assert.equal(filter({ region: 'bergisches-umland', style: 'industrie' }).length, 0)
})
