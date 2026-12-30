import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = process.cwd()
const failures = []

function read(relativePath) {
  return readFileSync(resolve(root, relativePath), 'utf8')
}

function requireText(relativePath, text) {
  if (!read(relativePath).includes(text)) {
    failures.push(`${relativePath} is missing required contract text: ${text}`)
  }
}

function forbidText(relativePath, text) {
  if (read(relativePath).includes(text)) {
    failures.push(`${relativePath} contains prohibited legacy text: ${text}`)
  }
}

const designSystem = 'styles/design-system.css'
const requiredTokens = [
  '--font-title:',
  '--font-section:',
  '--font-heading:',
  '--font-ui:',
  '--font-code:',
  '--font-prose:',
  '--text-hero:',
  '--prose-measure:',
  '--prose-line-height:',
  '--section-content-max:',
  '--section-inline-padding:',
  '--radius-button: 0;',
  '--touch-min: 44px;',
  // Living Architecture theme
  '--void: #090B0E;',
  '--graphite: #171D25;',
  '--titanium: #E1E5EA;',
  '--intelligence: #779CCB;',
  '--signal: #75B5A1;',
  "[data-theme='architecture'] {",
]

for (const token of requiredTokens) requireText(designSystem, token)
for (const selector of [
  '.ui-page-intro',
  '.ui-section',
  '.ui-section-heading',
  '.ui-prose',
  '.ui-media',
  '.ui-button',
]) {
  requireText(designSystem, selector)
}

const siteDocument = 'components/SiteDocument.tsx'
for (const fontAsset of [
  'bebas-neue-400.woff2',
  'dm-sans-normal-400-500.woff2',
  'dm-sans-italic-400-500.woff2',
  'space-mono-400.woff2',
  'source-serif-4-400-600.woff2',
]) {
  requireText(siteDocument, fontAsset)
}
requireText(siteDocument, '<html\n      lang={locale}\n      className=')
forbidText(siteDocument, '<body className=')

// The drawing and the WebGL scene must read one geometry, and the scene must stay a lazy import.
requireText('components/architecture/scene.ts', "from '@/lib/architecture/geometry'")
requireText('components/architecture/ArchitectureDrawing.tsx', "from '@/lib/architecture/geometry'")
requireText('components/architecture/ArchitectureStage.tsx', "await import('./scene')")
requireText('components/architecture/ArchitectureStage.tsx', 'prefers-reduced-motion: reduce')
for (const shell of ['components/Header.tsx', 'components/Footer.tsx', 'components/HomePage.tsx', 'components/cv/CvPage.tsx']) {
  requireText(shell, 'data-theme="architecture"')
}

const homepageHero = 'components/Hero.tsx'
forbidText(homepageHero, 'reveal-delay')
forbidText(homepageHero, 'className={styles.letter}')
forbidText('components/Hero.module.css', 'revealLetter3D')
forbidText('styles/globals.css', 'transform: translateY(110%);')

const buttonRuleStart = read(designSystem).indexOf('.ui-button,')
const buttonRuleEnd = read(designSystem).indexOf('}\n\n.btn::before', buttonRuleStart)
const buttonRule = read(designSystem).slice(buttonRuleStart, buttonRuleEnd)
if (!buttonRule.includes('border-radius: var(--radius-button);')) {
  failures.push('Shared button rule must use the square --radius-button token.')
}

const router = '.codex/skills/portfolio-experience-system/SKILL.md'
requireText(router, 'name: portfolio-experience-system')
for (const skill of [
  '$portfolio-design-system',
  '$portfolio-page-architecture',
  '$portfolio-case-study-system',
  '$portfolio-art-direction',
  '$impeccable-interface',
  '$editorial-language',
  '$no-ai-slop',
  '$humanizer',
  '$verify-rendered-ui',
]) {
  requireText(router, skill)
}

for (const skillPath of [
  '.codex/skills/portfolio-page-architecture/SKILL.md',
  '.codex/skills/portfolio-case-study-system/SKILL.md',
  '.codex/skills/portfolio-art-direction/SKILL.md',
  '.codex/skills/impeccable-interface/SKILL.md',
]) {
  requireText(skillPath, 'description:')
}

const caseStudyIndex = 'app/(es)/case-studies/page.tsx'
requireText(caseStudyIndex, 'className="ui-page-intro"')
requireText(caseStudyIndex, '<h1 id="case-studies-heading">{heading}</h1>')
forbidText(caseStudyIndex, '<h1 id="case-studies-heading" className="visually-hidden">')

const caseStudyHero = 'components/case-studies/CaseStudyHero.tsx'
forbidText(caseStudyHero, "window.addEventListener('scroll'")
for (const contractAttribute of [
  'data-case-study-hero',
  'data-presentation-family={presentationFamily}',
  'data-case-study-hero-label',
  'data-case-study-hero-tagline',
]) {
  requireText(caseStudyHero, contractAttribute)
}

const flagshipCaseStudyPages = [
  'reeprov',
  'cortex-aion',
  'applied-ai-operations',
  'iris',
  'halo-control',
  'opstwin',
]

for (const slug of flagshipCaseStudyPages) {
  const page = `app/(es)/case-studies/${slug}/page.tsx`
  if (!read(page).includes('FlagshipCaseStudy')) {
    failures.push(`${slug} must render FlagshipCaseStudy in the Living Architecture theme.`)
  }
}

const fullCaseStudyPages = [
  'ai-sports',
  'remoria',
  'relay',
  'searchsignal',
  'campaign-pulse',
  'demandos',
  'campaign-sandbox',
  'data-brief-ai',
  'website-auditor',
  'benchmark-dashboard',
  'blogagent',
  'territoryops-spain',
  'raul-portfolio',
]

for (const slug of fullCaseStudyPages) {
  const page = `app/(es)/case-studies/${slug}/page.tsx`
  const source = read(page)

  if (!source.includes('CaseStudyMiniNav')) {
    failures.push(`${slug} must use CaseStudyMiniNav for its shared chapter path.`)
  }

  if (!source.includes('CaseStudySnapshot') && !source.includes('CommercialCaseStudyIntro')) {
    failures.push(`${slug} must include the shared five-part case-study snapshot.`)
  }

  if (
    !source.includes('CaseStudyHero') &&
    !source.includes('data-case-study-hero')
  ) {
    failures.push(`${slug} must expose the shared case-study hero contract.`)
  }

  if (
    !source.includes('CaseStudyHero') &&
    !source.includes('CaseStudyHeroLabel') &&
    !source.includes('data-case-study-hero-label')
  ) {
    failures.push(`${slug} must render the shared case-study label.`)
  }
}

const caseStudyEditorial = 'data/case-study-editorial.ts'
requireText(caseStudyEditorial, "'relay'")

const caseStudyStyles = 'styles/case-study-new.css'
for (const selector of [
  'CASE-STUDY FOUNDATION LOCK',
  '.case-study-hero-foundation__label',
  'nav.case-study-mini-nav[data-case-study-mini-nav]',
]) {
  requireText(caseStudyStyles, selector)
}

const photographyPage = 'app/(es)/photography/page.tsx'
requireText(photographyPage, '<PhotographyIndex locale="es" />')
forbidText(photographyPage, '<h1 className="visually-hidden">')
forbidText(photographyPage, '<div className="grain" aria-hidden="true"></div>')
const photographyExperience = 'components/PhotographyExperience.tsx'
requireText(photographyExperience, 'data-photography-index')
requireText(photographyExperience, 'PHOTOGRAPHY_SERIES.map')
requireText(photographyExperience, 'data-series-image')

const appsIndex = 'app/(es)/apps/apps-page-shared.tsx'
requireText(appsIndex, "import styles from './AppsPages.module.css'")
requireText(appsIndex, 'className={`ui-page-intro ${styles.indexIntro}`}')
requireText(appsIndex, '<h1 id="apps-title">{copy.title}</h1>')
requireText(appsIndex, '<h2 className={styles.appCardTitle}>{app.name}</h2>')
forbidText(appsIndex, 'fontFamily:')
forbidText(appsIndex, 'rgba(')

const appDetail = 'app/(es)/apps/app-detail-shared.tsx'
requireText(appDetail, "import styles from './AppsPages.module.css'")
requireText(appDetail, '<h1 className={styles.detailTitle}>{app.name}</h1>')
requireText(appDetail, 'className={`ui-surface ${styles.metric}`}')
for (const legacyStyle of ['fontFamily:', 'rounded-[22px]', 'rounded-[28px]', 'rounded-[30px]', 'rounded-[32px]', 'rgba(']) {
  forbidText(appDetail, legacyStyle)
}

const appsStyles = 'app/(es)/apps/AppsPages.module.css'
for (const token of [
  '--surface-page',
  '--text-primary',
  '--font-heading',
  '--font-prose',
  '--text-hero',
  '--section-content-max',
  '--radius-md',
  '--touch-min',
  '--card-heading-block',
]) {
  requireText(appsStyles, token)
}

const appCard = 'components/apps/AppCard.tsx'
requireText(appCard, "import styles from './AppCard.module.css'")
requireText(appCard, 'className={styles.card}')
for (const legacyStyle of ['fontFamily:', 'rounded-[32px]', 'rgba(']) {
  forbidText(appCard, legacyStyle)
}

const appCardStyles = 'components/apps/AppCard.module.css'
for (const token of [
  '--surface-muted',
  '--font-heading',
  '--touch-min',
  '--card-heading-block',
  '--radius-md',
]) {
  requireText(appCardStyles, token)
}

const appVisual = 'components/apps/AppVisual.tsx'
for (const radius of ['rounded-[32px]', 'rounded-[28px]', 'rounded-[24px]', 'rounded-[22px]', 'rounded-[20px]', 'rounded-[18px]']) {
  forbidText(appVisual, radius)
}
requireText(appVisual, 'rounded-[var(--radius-md)]')

if (failures.length > 0) {
  console.error('Portfolio experience-system verification failed:')
  failures.forEach((failure) => console.error(`- ${failure}`))
  process.exitCode = 1
} else {
  console.log('Portfolio experience-system verification passed.')
}
