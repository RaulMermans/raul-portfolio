# Sprint 07 — Editorial Refinement & Professional Positioning Report

**Verdict:** `SPRINT_07_EDITORIAL_REFINEMENT_QUALIFIED`

## 1. Identifiers & Branching
- **Baseline commit (`main`):** `c5107d1` (`Merge pull request #40 from RaulMermans/sprint-07/creative-renaissance`)
- **Working branch:** `sprint-07/editorial-refinement` (production `main` remains untouched pending owner approval)
- **Direction:** **Quiet Confidence** — maximum perceived quality with minimum visual and cognitive noise.

## 2. Reference Analysis & Adopted Design Principles
| Reference | Extracted Principle | Application in raulmermans.com |
|---|---|---|
| **paco.me** | Content economy, disciplined sans-serif type scale, zero decorative chrome | Compact above-the-fold editorial hero (`424px` desktop height) with 2-column grid and understated text links |
| **rsms.me** | Multidisciplinary identity blending engineering, products, and photography | Unified narrative connecting Applied AI engineering, product software, and Fujifilm photography without competing gimmicks |
| **emilkowal.ski** | Interaction restraint; motion only for feedback, never delaying visibility | Eliminated `opacity: 0` initial-paint hiding in `InView.tsx` and 900ms blocking overlay in `PageTransition.tsx` |
| **rauno.me** | High-craft microinteractions without visual clutter | Preserved cursor-follow preview on the technical archive list while keeping primary project plates clean and direct |
| **brittanychiang.com** | Clear professional positioning and WCAG AA accessibility | Added dedicated verified **Professional Experience** section (`Hammam Al Ándalus`, `Perfumerías Primor`, merged OSS) with `0` serious/critical Axe violations |
| **brianlovin.com** | Scannable hierarchy separating flagship work, archive, experience, and contact | 5-band vertical rhythm: Compact Hero → Selected Work (3 flagships + technical archive) → Experience → Photography → Contact |

## 3. Design Decisions & Rationale
1. **Compact Editorial Hero (`424px` desktop vs `900px` full-screen baseline):** Replaced the oversized centered billboard with a 2-column editorial introduction so **Selected Work (`Reeprov`) is visible on the first screen** across desktop (`1440×900`), tablet (`768×1024`), and mobile (`390×844`).
2. **Clear Professional Positioning (EN & ES parity):** Established **Applied AI & Product Engineering** as primary identity, explicitly connecting agentic AI, reliability, decision intelligence, business background, and visual craft—without inflating seniority or fabricating metrics.
3. **Explicit Distinction Between Professional Roles and Independent Systems:** Added `#experience` sourced strictly from `data/cv.ts` (`Hammam Al Ándalus`, `Perfumerías Primor`, merged contributions to `OpenLIT`, `OpenJudge`, `Lemonade`), visually and textually separated from independent engineering systems (`Reeprov`, `Cortex Aion`, `Applied AI Operations`).
4. **Simplified Primary Navigation:** Standardized top-level navigation order to `Work · About · Photography · CV · Contact` (`Proyectos · Sobre mí · Fotografía · CV · Contacto`) with direct access to `/technical` and `/case-studies` from the Selected Work archive header.
5. **Removed Internal Jargon from Public Case Studies:** Replaced `See in Living Architecture` / `Role in the Living Architecture` on flagship case studies with `Back to selected work` / `System scope`.

## 4. Components Simplified, Improved, or Fixed
- `components/home/HomeEditorial.tsx` & `HomeEditorial.module.css`: Rebuilt around the Quiet Confidence 5-band hierarchy (Compact Hero, Selected Work, Experience, Photography, Contact).
- `components/PageTransition.tsx`: Removed the 900ms blocking curtain (`400ms` exit + `500ms` enter) and `overflow: hidden` body scroll lock; replaced with instant, non-blocking route scroll restoration + hash navigation.
- `components/motion/InView.tsx`: Removed `initial={{ opacity: 0 }}` visibility gating so primary content is never invisible on initial paint or fast scroll.
- `components/Header.tsx`: Fixed `/services/*` back-link (`/` instead of broken `/#services`).
- `components/Footer.tsx`, `data/site-copy.ts`, `components/home/HomeSections.tsx`: Unified location to **`Málaga, Spain`** / **`Málaga, España`** matching `data/cv.ts`.
- `components/case-studies/FlagshipCaseStudy.tsx`: Removed internal `Living Architecture` terminology from visitor-facing controls.
- `scripts/verify-export.sh`: Updated static-export assertions to verify new homepage copy and all 4 anchors (`work`, `experience`, `photography`, `contact`).

## 5. Functional Issues Independently Reproduced & Resolved (Phase F)
| Issue | Baseline Reproduction | Fix Applied | Post-Fix Verification |
|---|---|---|---|
| `#contact` anchor unreachable | `hasContactAnchor: false` on `/` and `/en/` | Added `#contact` closing section with `scroll-margin-top: 76px` | Clicking `Contacto` from `/about/` navigates to `/#contact` with section visible in viewport (`contactReachableFromAbout: true`) |
| Blank screens & unexpected scroll on route change | `PageTransition.tsx` locked scroll and showed overlay for 900ms | Replaced with instant scroll/hash handler | `/` → `/cv/` lands instantaneously at `scrollY: 0` with zero blank curtain |
| Content hidden via appearance animations | `hiddenFlagshipsOnLoad: 3` (`opacity: 0` on load) | Removed `opacity: 0` gate from `InView.tsx` | `hiddenFlagships: 0` across desktop, tablet, and mobile |
| Location inconsistency | `Madrid` on Home/Footer/SiteCopy vs `Málaga, Spain` in CV | Unified to `Málaga, Spain` / `Málaga, España` | Verified consistent across Home, Footer, SiteCopy, and CV |
| Broken `/#services` back link | `Header.tsx` linked `/services/*` back to nonexistent `/#services` | Updated to `/` | Clean navigation back to home |
| Technical portfolio discoverability | Only in footer | Added direct `Technical portfolio →` and `All case studies →` links in Selected Work archive | Directly visible on homepage |

## 6. Verification & QA Results (Local)
- **Build & Static Export:** `npm run build` — **106/106 static pages** compiled cleanly (`188.5 MiB`, 1,366 files, within Cloudflare Pages Free limits).
- **Automated Guards (9/9 passed):** `lint`, `type-check`, `verify:export`, `verify:cloudflare-pages`, `verify:experience-system`, `verify:route-registry`, `verify:project-taxonomy`, `lint:design-system`, `test:experience-guards`, `verify:canonical`.
- **Responsive Playwright QA:**
  - Desktop (`1440×900`): `0px` overflow, `heroHeight: 424px`, `workTop: 424px`, `0` broken images, `0` console/page errors.
  - Tablet (`768×1024`): `0px` overflow, `heroHeight: 516px`, `workTop: 516px`, `0` broken images, `0` console/page errors.
  - Mobile (`390×844`): `0px` overflow, `heroHeight: 572px`, `workTop: 572px`, `0` broken images, `0` console/page errors.
- **Accessibility (Axe-core):** `0` serious or critical violations on `/` and `/en/`.
- **Manual Screenshot Review:** Inspected desktop (ES & EN), tablet, mobile, and full-page renders against baseline captures (`baseline-*.png` vs `after-*.png`).

## 7. Remaining Limitations
- **Downloadable CV PDF:** As documented in `data/cv.ts`, static PDF downloads in `public/cv/` remain intentionally held until phone-redacted PDF copies are approved for public distribution. The CV page cleanly provides `Print or save as PDF` without exposing a personal phone number or broken link.
- **Production verification:** All checks above are locally verified on `sprint-07/editorial-refinement`; production (`main`) has not been modified pending owner review of the PR and Cloudflare Pages preview deployment.

## 8. Release & Rollback Plan
- **Release:** Review the Pull Request and Cloudflare Pages preview URL for `sprint-07/editorial-refinement`, then authorize merge into `main`. Cloudflare Pages automatically builds and deploys `main` upon merge.
- **Rollback:** `git revert <merge-commit-sha>` on `main` (or revert via GitHub PR UI), which restores baseline `c5107d1` cleanly within one Cloudflare Pages build cycle (~2 minutes).

## 9. Recommended Next Steps
1. Review the Cloudflare Pages preview URL on desktop and mobile.
2. Supply phone-redacted EN/ES CV PDFs to `public/cv/` if direct PDF download is desired alongside print-to-PDF.
3. Authorize merge of the Sprint 07 Editorial Refinement PR into `main`.
