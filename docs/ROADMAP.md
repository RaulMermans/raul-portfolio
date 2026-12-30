# Roadmap

## Sprint 01: repositioning, design system, interactive foundation

Architecture theme and tokens, navigation, home page, structure with SVG and WebGL renderers, domain exploration, project mapping, CV page, commercial situations, documentation, automated checks.

## Sprint 01.1: qualification

View that moves in on a domain, exchange with the business, context recovery, type alignment of older dark pages, CV download pipeline, dependency updates. Results and open items: [QUALIFICATION_01_1](QUALIFICATION_01_1.md).

## Sprint 02: spatial experience

Six distinct forms with named parts, a camera that moves in, routes for problems and systems, addresses and history for every state, two calculated journeys, problem explorer, search. Results and open items: [QUALIFICATION_02](QUALIFICATION_02.md).

## Sprint 03: commercial intelligence, engineering evidence & unified experience

- **Centralized project evidence:** `data/project-evidence.ts` unifies project facts, verified metrics, limitations and stages across the architecture explorer, homepage, flagship case studies, mission explorer, search and CV references.
- **Six flagship engineering case studies:** Dedicated Living Architecture pages for Reeprov, Cortex Aion, Applied AI Operations, IRIS, HALO Control and OpsTwin, each with a distinctive interactive architecture visual.
- **Interactive business simulation:** Deterministic OpsTwin-inspired 8-hour shift simulation (`#ops-simulation`) on the homepage and inside the OpsTwin case study.
- **Unified dark theme:** Technical case studies, app details and services migrated into the Living Architecture dark palette; creative, photography and visuals retain independent editorial art direction.
- **Commercial positioning:** Services redesigned into native Living Architecture pages around four coherent pillars (AI Systems & Applications, Data & Business Intelligence, Automation & Software Integration, Custom Software & Technical Collaboration), with expanded Business Mission Explorer components.
- **Mobile & performance recovery:** Mobile spatial domain bar (`mobileDomainBar`) integrated with the stage; zero per-frame layout reads, pre-allocated stream lengths, dirty-flagged `layStreams`, deferred first WebGL draw, and tighter pixel/idle-FPS caps.
- **Still open:** English and Spanish CV PDFs (pending supply by Raúl) and physical GPU/phone hardware profiling.

## Sprint 04: proposed

1. **Authoritative CV PDFs.** Ingest the supplied English and Spanish CV PDFs into `public/cv/`, synchronize `data/cv.ts`, and lock with `npm run verify:cv -- --record`.
2. **Real-device hardware qualification.** Measure frame times, memory, thermal behavior and touch ergonomics on physical Apple Silicon, Windows integrated GPU, iOS Safari and Android Chrome devices.
3. **Interactive repository trace embeds.** Publish sanitized, real recorded traces from Reeprov and Applied AI Operations once public redaction pipelines are finalized.
4. **Progressive legacy CSS cleanup.** Replace remaining `data-paper-tokens="remapped"` wrappers on older supporting technical case studies with native Architecture modules.

## Deferred on purpose

- A configurator for business problems, lead capture, prices.
- Live agents, a chatbot or a control panel. The demonstrations stay calculated.
- Real recorded traces inside the structure, until they can be published.
- Pinch zoom on the structure. It would compete with the zoom of the page.
