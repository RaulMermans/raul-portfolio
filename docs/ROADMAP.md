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

## Sprint 04: creative excellence, production qualification & launch readiness

- **Bespoke Living Architecture Open Graph asset:** Generated `public/images/og/living-architecture-og.png` (1200×630, 28 KB) and wired `siteConfig.defaultImage` and `public/llms.txt` to all six flagship case studies and four commercial pillars.
- **Production security & cache headers:** Hardened `public/_headers` with `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, and `/cv/*` caching while preserving `*.pages.dev` `X-Robots-Tag: noindex`.
- **Static export audit & cleanup:** Audited the 191 MiB export breakdown (160 MiB photography/visuals + derivatives never transferred on homepage loads; 3.8 MiB total `_next` assets across the entire site), removed 2.0 MiB of unreferenced legacy service images, and measured exact initial homepage transfer size.
- **Physical MacBook GPU qualification:** Verified real Metal/ANGLE hardware WebGL initialization, FPS, frame times, and context recovery on macOS Apple Silicon (documenting remaining physical mobile/Windows gaps honestly).
- **Release readiness:** Authored `docs/RELEASE_CHECKLIST.md` and `docs/QUALIFICATION_04.md` with deployment, rollback, and live smoke-test procedures.
- **Remaining external items:** Authoritative EN/ES CV PDFs (pending supply by Raúl), physical iPhone/Android/Windows testing, and authorized production deployment + live smoke verification.

## Sprint 05: market activation & professional conversion

- **Release closure finding:** Live verification on `www.raulmermans.com` identified that `[CF-Pages-Skip]` on PR `#35` and PR `#36` kept Cloudflare Pages on the Sprint 02 build despite green `main` CI (`3106c09`).
- **Positioning & commercial conversion:** Sharpened 5-second hero positioning for Applied AI / AI Solutions / Forward Deployed Engineering & independent collaboration; added 8 focused, illustrative initial engagement formats across the four service pillars (`data/engagement-formats.ts`).
- **Professional distribution:** Generated 6 bespoke 1200×630 flagship Open Graph PNGs (`/images/og/flagship-*.png`), added a restrained share & next-steps section on every flagship case study, and authored `docs/DISTRIBUTION_GUIDE.md`.
- **Privacy-conscious analytics:** Implemented cookieless, zero-PII `lib/analytics.ts` alongside Cloudflare Web Analytics guidance in `docs/ANALYTICS.md`.
- **External validation protocol:** Authored `docs/VALIDATION_PROTOCOL.md` for 3 real external participants (recruiter, engineer, business owner), keeping the external gate explicitly open.

## Sprint 06: production launch & V1 closure

- **Production deployment:** Merged PR `#37` (`4fd7f9c`) to `main` without `[CF-Pages-Skip]` to publish Sprints 03–05 live to `https://www.raulmermans.com`, followed by live smoke testing and real Apple M3 Pro GPU verification.
- **Authoritative CV synchronization:** Updated `data/cv.ts` in both languages with verified employers, dates, UAX Master's in Big Data, IE University BBA + UCF exchange, merged OSS contributions (OpenLIT, OpenJudge, Lemonade), and technical skills (personal phone number omitted; downloadable PDFs held until phone-redacted files are supplied).
- **Distribution handoff:** Authored `docs/LAUNCH_KIT.md` with launch announcement, outreach templates, audience mapping, and cookieless UTM attribution links.

## V1 Maintenance Backlog (Post-V1, Not Scheduled as a Sprint)

- Publish phone-redacted `public/cv/raul-mermans-cv-{en,es}.pdf` and lock with `npm run verify:cv -- --record`.
- Conduct the 3 external usability sessions defined in `docs/VALIDATION_PROTOCOL.md` and record real findings in `docs/VALIDATION_RESULTS.md`.
- Measure real physical iPhone Safari, Android Chrome, and Windows integrated-GPU behavior as devices become available.
- Progressively retire remaining `data-paper-tokens="remapped"` CSS wrappers on older supporting technical case studies when touching those pages.

## Deferred on purpose

- A configurator for business problems, lead capture, prices.
- Live agents, a chatbot or a control panel. The demonstrations stay calculated.
- Real recorded traces inside the structure, until they can be published.
- Pinch zoom on the structure. It would compete with the zoom of the page.
