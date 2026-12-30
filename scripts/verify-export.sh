#!/usr/bin/env bash

set -euo pipefail

assert_file() {
  test -f "$1" || {
    echo "Missing exported file: $1"
    exit 1
  }
}

assert_contains() {
  local file="$1"
  local text="$2"

  grep -Fq "$text" "$file" || {
    echo "Expected text not found in $file: $text"
    exit 1
  }
}

assert_absent() {
  local file="$1"
  local text="$2"

  if grep -Fq "$text" "$file"; then
    echo "Prohibited text found in $file: $text"
    exit 1
  fi
}

assert_file out/index.html
assert_file out/en/index.html
assert_file out/case-studies/iris/index.html
assert_file out/en/case-studies/iris/index.html
assert_file out/case-studies/local-ai-coding-agent/index.html
assert_file out/en/case-studies/local-ai-coding-agent/index.html
assert_file out/case-studies/index.html
assert_file out/en/case-studies/index.html
assert_file out/case-studies/blogagent/index.html
assert_file out/en/case-studies/blogagent/index.html
assert_file out/case-studies/relay/index.html
assert_file out/en/case-studies/relay/index.html
assert_file out/photography/index.html
assert_file out/en/photography/index.html

for series in morocco the-waterline; do
  assert_file "out/photography/$series/index.html"
  assert_file "out/en/photography/$series/index.html"
  assert_contains out/photography/index.html "href=\"/photography/$series/\""
  assert_contains out/en/photography/index.html "href=\"/en/photography/$series/\""
done

for file in out/photography/on-foot/index.html out/en/photography/on-foot/index.html; do
  if test -e "$file"; then
    echo "Withdrawn series still exported: $file"
    exit 1
  fi
done
assert_absent out/sitemap.xml "/photography/on-foot"

assert_file out/en/services/ai-integrations/index.html
assert_file out/en/services/creative-automation/index.html
assert_file out/en/services/brand-systems/index.html
assert_file out/en/services/product-prototypes/index.html
assert_file out/en/services/web-development/index.html

assert_file out/services/integraciones-ia/index.html
assert_file out/services/automatizacion-creativa/index.html
assert_file out/services/sistemas-de-marca/index.html
assert_file out/services/prototipos-producto-ia/index.html
assert_file out/services/desarrollo-web/index.html

assert_contains out/en/index.html "Raúl Mermans"
assert_contains out/en/index.html "Applied AI Engineer"
assert_contains out/en/index.html "Intelligence, engineered."
for domain in data agents infrastructure reliability automation decision; do
  assert_contains out/en/index.html "id=\"domain-$domain\""
  assert_contains out/index.html "id=\"domain-$domain\""
done
for anchor in architecture work services contact; do
  assert_contains out/en/index.html "id=\"$anchor\""
  assert_contains out/index.html "id=\"$anchor\""
done
assert_contains out/en/index.html "href=\"/en/cv/\""
assert_file out/cv/index.html
assert_file out/en/cv/index.html
assert_contains out/sitemap.xml "https://www.raulmermans.com/en/cv/"

assert_contains out/index.html "Raúl Mermans"
assert_contains out/index.html "ingeniero de IA aplicada"
assert_contains out/index.html "Inteligencia, hecha ingeniería."
assert_contains out/index.html "href=\"/cv/\""

assert_contains out/en/services/ai-integrations/index.html "Automation &amp; Software Integration"
assert_contains out/en/services/creative-automation/index.html "Data &amp; Business Intelligence"
assert_contains out/en/services/brand-systems/index.html "Brand Systems and Creative Direction"
assert_contains out/en/services/product-prototypes/index.html "AI Systems &amp; Applications"
assert_contains out/en/services/web-development/index.html "href=\"/services/desarrollo-web/\""

assert_contains out/services/integraciones-ia/index.html "Automatización e integración de software"
assert_contains out/services/automatizacion-creativa/index.html "Datos e inteligencia de negocio"
assert_contains out/services/sistemas-de-marca/index.html "Sistemas de Marca y Dirección Creativa"
assert_contains out/services/prototipos-producto-ia/index.html "Sistemas y aplicaciones de IA"
assert_contains out/services/desarrollo-web/index.html "href=\"/en/services/web-development/\""

assert_file out/case-studies/reeprov/index.html
assert_file out/en/case-studies/reeprov/index.html
assert_file out/case-studies/cortex-aion/index.html
assert_file out/en/case-studies/cortex-aion/index.html
assert_file out/case-studies/applied-ai-operations/index.html
assert_file out/en/case-studies/applied-ai-operations/index.html

assert_contains out/en/case-studies/index.html "View case study: AI Sports Campaign"
assert_contains out/en/case-studies/index.html "View case study: BlogAgent"
assert_contains out/en/case-studies/index.html "View case study: Relay"
assert_contains out/en/case-studies/index.html "View case study: IRIS"
assert_contains out/en/case-studies/index.html "View case study: Local AI Coding Agent"
assert_contains out/en/case-studies/index.html "View case study: HALO Control"
assert_contains out/en/case-studies/index.html "View case study: DemandOS"
assert_contains out/en/case-studies/index.html "View case study: OpsTwin"
assert_contains out/en/case-studies/index.html "View case study: SearchSignal"
assert_contains out/en/case-studies/index.html "View case study: DataBrief AI"
assert_contains out/en/case-studies/index.html "View case study: Website Audit Agent"
assert_contains out/en/case-studies/index.html "View case study: Campaign Sandbox"
assert_contains out/case-studies/index.html "Ver caso de estudio: Campaña deportiva con IA"
assert_contains out/case-studies/index.html "Ver caso de estudio: BlogAgent"
assert_contains out/case-studies/index.html "Ver caso de estudio: Relay"

assert_contains out/en/case-studies/blogagent/index.html "reviewer veto before publication"
assert_contains out/case-studies/blogagent/index.html "poder de veto antes de publicar"

if test -e out/es; then
  echo "Unexpected duplicate /es export found. Spanish must use the default canonical routes."
  exit 1
fi

assert_absent out/en/case-studies/index.html "Digital identity system that structures AI/product work"
assert_absent out/en/case-studies/index.html "For faster UX, SEO, and conversion diagnostics"

assert_absent out/en/index.html "Request an AI Workflow Audit"
assert_absent out/en/index.html "Marketing + CRM"
assert_absent out/en/index.html "Start with the workflow"
assert_absent out/en/index.html "Send Project Brief"
assert_absent out/en/index.html "Send Creative Systems Brief"
assert_absent out/en/index.html "Discuss an AI Integration"
assert_absent out/index.html "Sistemas de IA · Agentes · Automatización"
assert_absent out/index.html "Automatización CRM"
assert_absent out/index.html "Enviar brief de sistema creativo"
assert_absent out/index.html "Hablar de una integración IA"

node <<'NODE'
const fs = require('node:fs')

function assertCaseStudyLinkOrder(file, localePrefix, slugs) {
  const html = fs.readFileSync(file, 'utf8')
  const expectedHrefs = slugs.map(
    slug => `${localePrefix}/case-studies/${slug}/`
  )
  const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map(match => match[1])
  const caseStudiesPath = `${localePrefix}/case-studies/`
  const actualHrefs = hrefs.filter(
    href => href !== caseStudiesPath && href.startsWith(caseStudiesPath)
  )

  if (JSON.stringify(actualHrefs) !== JSON.stringify(expectedHrefs)) {
    throw new Error(
      `Incorrect case-study link order in ${file}: ${actualHrefs.join(', ')}`
    )
  }
}

const caseStudySlugs = [
  'reeprov',
  'cortex-aion',
  'applied-ai-operations',
  'iris',
  'halo-control',
  'opstwin',
  'local-ai-coding-agent',
  'demandos',
  'searchsignal',
  'data-brief-ai',
  'relay',
  'website-auditor',
  'campaign-sandbox',
  'campaign-pulse',
  'benchmark-dashboard',
  'blogagent',
  'territoryops-spain',
  'ai-sports',
  'remoria',
  'raul-portfolio',
  'bi-notebook-lab',
]

assertCaseStudyLinkOrder(
  'out/en/case-studies/index.html',
  '/en',
  caseStudySlugs
)
assertCaseStudyLinkOrder('out/case-studies/index.html', '', caseStudySlugs)
NODE

echo "Static export verification passed."
