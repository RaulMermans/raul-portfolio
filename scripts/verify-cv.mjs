// Keeps /cv, /en/cv and the downloadable PDFs in step.
//
//   npm run verify:cv              fails when the page or a PDF changed without a joint review
//   npm run verify:cv -- --record  after comparing both languages with the page, records the review
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const RECORD = 'data/cv-documents.json'
const FILES = { en: 'public/cv/raul-mermans-cv-en.pdf', es: 'public/cv/raul-mermans-cv-es.pdf' }
const sha = (path) => createHash('sha256').update(readFileSync(path)).digest('hex')
const fail = (message) => { console.error(`CV check failed: ${message}`); process.exit(1) }

const present = Object.keys(FILES).filter((locale) => existsSync(FILES[locale]))
if (present.length === 1) fail(`only the ${present[0]} PDF exists. Both languages are published together.`)
for (const locale of present) {
  if (readFileSync(FILES[locale]).subarray(0, 5).toString() !== '%PDF-') fail(`${FILES[locale]} is not a PDF.`)
}

const current = present.length
  ? {
      reviewedContent: sha('data/cv.ts'),
      ...Object.fromEntries(present.map((locale) => [locale, { href: FILES[locale].replace('public', ''), sha256: sha(FILES[locale]) }])),
    }
  : { reviewedContent: null, en: null, es: null }

if (process.argv.includes('--record')) {
  writeFileSync(RECORD, `${JSON.stringify(current, null, 2)}\n`)
  console.log(`Recorded in ${RECORD}.`)
} else {
  const recorded = JSON.parse(readFileSync(RECORD, 'utf8'))
  if (recorded.reviewedContent !== current.reviewedContent) fail('data/cv.ts changed, or the PDFs were added or removed, since the last review.')
  for (const locale of Object.keys(FILES)) {
    if (recorded[locale]?.sha256 !== current[locale]?.sha256) fail(`${FILES[locale]} differs from the reviewed file.`)
  }
}
console.log(present.length ? 'CV page and PDFs match the last review.' : 'CV PDFs are not supplied yet. The page offers printing only.')
