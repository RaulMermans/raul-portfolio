# Living Architecture — Production Release Checklist

> **V1 Production Release Record (2026-12-31):** Deployed commit `cc94667` to `https://www.raulmermans.com` via Cloudflare Pages deployment `8936f1f9-c1e3-4340-93a0-ce901d0d09fe`. Rollback target: `4fd7f9c`. See `docs/QUALIFICATION_V1.md` for full live verification evidence.

## 1. Pre-Release Gate (Automated & Local)

- [x] `npm run type-check` passes with 0 errors.
- [x] `npm run lint` passes with 0 errors and 0 warnings.
- [x] `npm run build` succeeds and generates all static routes (`105/105`).
- [x] `npm run verify:export` passes.
- [x] `npm run verify:cloudflare-pages` passes (well within Cloudflare Pages Free 25 MiB per-file limit).
- [x] `npm run verify:experience-system`, `verify:route-registry`, `verify:project-taxonomy`, `lint:design-system`, `test:experience-guards`, `verify:cv`, and `verify:canonical` all pass.
- [x] `npm audit` reports 0 production vulnerabilities.
- [x] Hosted GitHub Actions CI (`Quality and static export checks` + `Critical browser and accessibility checks`) is 100% green on the release PR (`52939384924`).
- [x] All changed Linux visual baselines have been individually reviewed.

## 2. Deployment Instructions (Cloudflare Pages)

Production deploys from `main` via Cloudflare Pages static export (`out/`). Branch previews remain suppressed on `[CF-Pages-Skip]` commits until explicit release authorization.

1. Confirm explicit authorization from Raúl Mermans to merge the release PR into `main`.
2. Merge the release PR into `main` (without `[CF-Pages-Skip]` on the final release merge commit when triggering production deployment, or trigger a manual Cloudflare Pages deployment from `main`).
3. Confirm Cloudflare Pages build completes and publishes `out/` to `https://www.raulmermans.com`.

## 3. Post-Deployment Live Smoke-Test Plan

Do **not** declare `LIVING_ARCHITECTURE_V1_PRODUCTION_QUALIFIED` until every live check below passes on `https://www.raulmermans.com`:

1. **Homepage (ES `/` & EN `/en/`):** Hero positioning, Living Architecture WebGL/SVG stage, domain & part selection, Business Mission Explorer, Data Journey, Agent Journey, OpsSimulation, and contact links load with 0 console errors.
2. **Flagship Case Studies:** Verify `/en/case-studies/reeprov/`, `/en/case-studies/cortex-aion/`, `/en/case-studies/applied-ai-operations/`, `/en/case-studies/iris/`, `/en/case-studies/halo-control/`, and `/en/case-studies/opstwin/` (plus Spanish equivalents) render in the dark Living Architecture theme with working interactive controls.
3. **Services & CV:** Verify all four commercial service pillars, `/cv/`, `/en/cv/`, and direct PDF downloads (once `public/cv/raul-mermans-cv-{en,es}.pdf` are supplied).
4. **Security & SEO Headers:** `curl -I https://www.raulmermans.com/en/` confirms `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, and `og:image` resolves to `/images/og/living-architecture-og.png` (`200 OK`).
5. **Cloudflare Preview Noindex:** Confirm `*.pages.dev` preview URLs still return `X-Robots-Tag: noindex`.
6. **Real-User Mobile Check:** Open `https://www.raulmermans.com/en/` on an actual smartphone and verify touch scrolling, mobile domain bar, CV access, and absence of horizontal overflow.

## 4. Rollback Procedure

1. **Cloudflare Pages Instant Rollback (fastest, <30s):** Open Cloudflare Dashboard → Workers & Pages → `raul-portfolio` → Deployments → select the previous verified production deployment → **Rollback to this deployment**.
2. **Git Revert (source rollback):** `git revert -m 1 <merge-commit-sha> && git push origin main` to restore `main` cleanly and trigger a fresh static build.

## 5. Content & CV Maintenance Workflow

- **Adding/updating a project:** Edit `data/project-evidence.ts` and `docs/PROJECT_EVIDENCE.md` together, then register in `data/portfolio-experience.ts`, `data/case-studies.ts`, and `data/case-study-editorial.ts` if adding a dedicated case study. Run `npm run verify:project-taxonomy && npm run verify:experience-system`.
- **Updating the CV:** Save both `public/cv/raul-mermans-cv-en.pdf` and `public/cv/raul-mermans-cv-es.pdf`, synchronize `data/cv.ts` in both languages, inspect for private details (address/phone), and run `npm run verify:cv -- --record`.
