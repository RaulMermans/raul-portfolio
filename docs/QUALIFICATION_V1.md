# Living Architecture — V1 Production Qualification (`LIVING_ARCHITECTURE_V1_PRODUCTION_QUALIFIED`)

**Qualification Date:** 2026-12-31
**Production URL:** `https://www.raulmermans.com`
**Production Commit:** `cc94667ddd52d2fadb7d7a4ebd2e79d9c991ade9` (`main`, PR `#38`)
**Cloudflare Pages Deployment ID:** `8936f1f9-c1e3-4340-93a0-ce901d0d09fe` (`status: completed`, `conclusion: success`)
**Rollback Target:** `4fd7f9c` (previous `main` commit) or Cloudflare Pages instant rollback
**Hosted CI (PR #38):** Run `52939384924` — `Quality and static export checks` (`success`) + `Critical browser and accessibility checks` (`success`)

---

## 1. Live Route Availability (`https://www.raulmermans.com`)

All verified live via HTTP `GET` (`200 OK`):

- **Homepages:** `/`, `/en/`
- **About & CV:** `/about/`, `/en/about/`, `/cv/`, `/en/cv/`
- **Flagship Case Studies (12 routes):**
  - `/case-studies/reeprov/`, `/en/case-studies/reeprov/`
  - `/case-studies/cortex-aion/`, `/en/case-studies/cortex-aion/`
  - `/case-studies/applied-ai-operations/`, `/en/case-studies/applied-ai-operations/`
  - `/case-studies/iris/`, `/en/case-studies/iris/`
  - `/case-studies/halo-control/`, `/en/case-studies/halo-control/`
  - `/case-studies/opstwin/`, `/en/case-studies/opstwin/`
- **Commercial Service Pillars (10 routes):**
  - `/en/services/{ai-integrations,brand-systems,creative-automation,product-prototypes,web-development}/`
  - `/services/{integraciones-ia,sistemas-de-marca,automatizacion-creativa,prototipos-producto-ia,desarrollo-web}/`
- **Bespoke Open Graph Imagery (7 PNGs):**
  - `/images/og/living-architecture-og.png`
  - `/images/og/flagship-{reeprov,cortex-aion,applied-ai-operations,iris,halo-control,opstwin}.png`
- **Discoverability:** `/llms.txt`, `/sitemap.xml`, `/robots.txt`

## 2. Security Headers & Preview Indexing

Verified live on `https://www.raulmermans.com/en/`:
- `x-content-type-options: nosniff`
- `x-frame-options: SAMEORIGIN`
- `referrer-policy: strict-origin-when-cross-origin`
- `permissions-policy: camera=(), microphone=(), geolocation=()`
- `strict-transport-security: max-age=31536000; includeSubDomains`
- `og:image` resolves to `https://www.raulmermans.com/images/og/flagship-reeprov.png` on `/en/case-studies/reeprov/` and `https://www.raulmermans.com/images/og/living-architecture-og.png` on `/en/`.
- Preview hostname `https://8936f1f9.raul-portfolio.pages.dev/en/` returns `x-robots-tag: noindex`.

## 3. Live Real-Hardware Qualification (Apple M3 Pro)

Measured directly against `https://www.raulmermans.com/en/` using hardware-accelerated Chromium (`ANGLE Metal Renderer: Apple M3 Pro`, 1280×900 @ 2x DPR):

| Metric | Live Production Result |
| --- | --- |
| GPU Renderer | `ANGLE (Apple, ANGLE Metal Renderer: Apple M3 Pro, Unspecified Version)` |
| WebGL Stage Active | Yes (`stageCanvasCount: 1`) |
| Live LCP | `1,860 ms` (Good CWV `<= 2,500 ms`) |
| Live CLS | `0` |
| Live TBT | `70 ms` (Good CWV `<= 200 ms`, down from ~2,100 ms in Sprint 02) |
| Frame Time (`p50` / `p95`) | `8.3 ms` / `9.3 ms` |
| Initial Transfer Size | `650 KiB` across `37` requests (`382 KiB` JS, `63 KiB` CSS, `5 KiB` images) |
| Console / Page Errors | `0` desktop, `0` mobile |

## 4. Live Functional, Fallback & Accessibility Verification

- **Interactive features verified live:** Mission Explorer deep link (`#mission-numbers`), deterministic OpsTwin-inspired shift simulation (`#ops-simulation` slider responds live), Reeprov flagship case study, AI Integrations service page with engagement formats, and synchronized CV (`/en/cv/` and `/cv/`).
- **Fallbacks verified live:** `prefers-reduced-motion: reduce` keeps hero & architecture readable; no-WebGL fallback renders semantic SVG architecture cleanly.
- **Mobile (390×844 touch viewport) verified live:** `0 px` horizontal overflow, `[data-mobile-domain-bar]` visible, `0` console errors.
- **WCAG 2.0/2.1 A/AA (axe-core) verified live:** `0` violations across `/`, `/en/`, `/en/cv/`, `/en/case-studies/reeprov/`, and `/en/services/ai-integrations/`.

## 5. CV Synchronization & Privacy Status

- `data/cv.ts` (EN & ES) is synchronized live on `/cv/` and `/en/cv/` with Raúl Mermans's supplied CV documents (`Hammam Al Ándalus`, `Perfumerías Primor`, `UAX`, `IE University`, `Hugging Face AI Agents Course`, merged OSS contributions `OpenLIT`, `OpenJudge`, `Lemonade`, `NASA Space Apps 2026 — AETHRA`, `IE Marketing Lab`).
- Personal phone number (`+34 619 51 29 61`) is intentionally excluded from the website and guarded by `scripts/verify-canonical-output.mjs`.
- **Direct PDF downloads held:** Per Raúl's explicit privacy decision, `public/cv/raul-mermans-cv-{en,es}.pdf` are held until phone-redacted PDFs are supplied; `/cv/` and `/en/cv/` provide print-to-PDF parity in the meantime.

## 6. Remaining Limitations & Open External Gates

- **Untested physical hardware:** Physical iPhone Safari, physical Android Chrome, and physical Windows integrated GPU laptop were not accessible in this session and remain open hardware verification items.
- **External usability validation:** The 3-participant validation protocol (`docs/VALIDATION_PROTOCOL.md` — recruiter, technical engineer, non-technical business owner) has not yet been conducted with real participants.
- **Commercial & employment outcomes:** Live analytics, hiring conversion, and client engagement metrics require real visitor traffic and remain separate external validation gates.
- **Distribution handoff:** Launch kit is ready in `docs/LAUNCH_KIT.md`; no social posts or outreach messages were sent automatically.

---

**Verdict:** `LIVING_ARCHITECTURE_V1_PRODUCTION_QUALIFIED`
