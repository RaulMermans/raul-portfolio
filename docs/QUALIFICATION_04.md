# Sprint 04 qualification

Status, 30 December 2026. Baseline: commit `c2e5280` (merged Sprint 03, PR `#35`).

| Item | State |
| --- | --- |
| Baseline & hosted CI qualification | Complete (`c2e5280` merged green; Sprint 04 PR verified via hosted CI) |
| Unified visual language & dark-theme migration | Complete across homepage, flagships, technical case studies, app details, services, about, CV, search |
| Bespoke Living Architecture Open Graph asset | Complete (`public/images/og/living-architecture-og.png`, 1200×630, 28 KB) + `public/llms.txt` updated |
| Production security & cache headers | Complete (`public/_headers`: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `/cv/*`, `*.pages.dev` `noindex`) |
| Production dependency security audit | Complete: `0` vulnerabilities across all dependencies (`npm audit`: 0 total) |
| Static export & transfer audit | Complete: 189.2 MiB total export (160 MiB photography/visuals + derivatives never loaded on homepage; 5 KiB initial hero image transfer; 2.0 MiB unreferenced legacy service images removed) |
| Project evidence audit (6 flagship GitHub repos) | Complete: all 6 public repositories verified live & active via GitHub API |
| Physical MacBook GPU qualification | Complete on Apple M3 Pro (`ANGLE Metal Renderer`): WebGL active, `p50 = 8.3 ms`, `p95 = 9.3 ms` frame time, `TBT = 263 ms`, `CLS = 0.0000`, `0` console errors |
| Physical iPhone Safari, Android Chrome & Windows iGPU | **Open.** Not physically attached in this environment; covered by Playwright mobile/WebKit emulation + automatic SVG fallback ladder |
| Authoritative CV PDFs (EN & ES) | **Open.** Not yet supplied in `public/cv/`; `/cv` and `/en/cv` verified accurate and print-ready, `npm run verify:cv` pipeline ready |
| Production deployment & live smoke test | **Pending explicit release authorization** (see [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md)) |

## Pre-Release Verdict

`LIVING_ARCHITECTURE_SPRINT_04_RELEASE_READY` (pre-release; `LIVING_ARCHITECTURE_V1_PRODUCTION_QUALIFIED` applies only after separately authorized deployment and live-site smoke verification).

## Physical Device Qualification Matrix

| Device / Browser | Status | Measured / Observed |
| --- | --- | --- |
| MacBook Pro (Apple M3 Pro, macOS arm64, Chromium 145, ANGLE Metal) | **Tested (Real GPU)** | WebGL active; camera transition `p50 = 8.3 ms`, `p95 = 9.3 ms` (128 samples); `TBT = 263 ms`; `CLS = 0.0000`; `0` console errors |
| Headless Chromium (forced SwiftShader software WebGL) | **Tested (Software)** | `355 ms` median desktop TBT (down from `~2,100 ms` in Sprint 02) |
| Headless Chromium (SVG fallback, desktop & 4× CPU mobile) | **Tested (Emulated)** | Desktop LCP `148 ms` (`0 ms` TBT); Mobile 4× CPU LCP `172 ms` (`180 ms` TBT); `CLS = 0.0000` |
| Hosted Linux CI (Chromium desktop/mobile + WebKit smoke) | **Tested (CI)** | Full Playwright + axe-core + Linux visual baseline suite |
| Physical iPhone Safari / Android Chrome / Windows iGPU | **Not available locally** | Documented gap; protected by progressive SVG fallback, `prefers-reduced-motion`, Save-Data guard, and `failIfMajorPerformanceCaveat: true` |

## Static Export vs Initial Homepage Transfer

- **Total static export (`out/`):** `189.2 MiB` across `1,352` files (well below Cloudflare Pages Free 25 MiB per-file limit; largest file: `images/case-studies/remoria/hero/hero.webp` at `3.0 MiB`).
- **Breakdown:** `95 MiB` responsive WebP derivatives + `65 MiB` photography + `28 MiB` case-study media + `10 MiB` visuals; entire Next.js app (`out/_next`) is `3.8 MiB`.
- **Actual initial homepage `/en/` transfer (uncompressed local HTTP):** `2,386 KiB` across 44 requests (`163 KiB` HTML, `502 KiB` CSS, `1,433 KiB` JS including lazy Three.js chunk, `170 KiB` fonts, **`5 KiB` images**). Over Cloudflare Pages Brotli/gzip compression this transfers at ~600–650 KiB total.
