# Sprint 07 — Gate A: Current Website Audit & Preservation Matrix

**Date:** 2026-12-31  
**Baseline:** Production (`https://www.raulmermans.com/`) & repository `main` branch (`sprint-07/creative-renaissance` branched cleanly from `main`).

---

## 1. Current Website Audit (`raulmermans.com` & Repo)

### What works strongly (Engineering & Substance Assets)
- **Authentic, verifiable evidence base:** `data/project-evidence.ts`, `data/living-architecture.ts`, and `docs/PROJECT_EVIDENCE.md` enforce strict honesty about maturity stages (`public-beta`, `release-candidate`, `prototype`, `private-system`) and documented limits. Zero fabricated production claims.
- **Strong technical architecture:** Next.js 16 App Router with static-friendly architecture, full ES/EN localization (`app/(es)` & `app/(en)`), `lib/i18n.ts`, `lib/metadata.ts`, structured JSON-LD data, and automated CI guards (`verify:experience-system`, `lint:design-system`, `verify:route-registry`, `verify:cv`, Playwright E2E + Axe).
- **Substantial interactive engineering assets:**
  - Single-geometry Living Architecture model (`lib/architecture/geometry.ts`, SVG fallback + lazy-loaded Three.js `scene.ts`, `prefers-reduced-motion` aware).
  - Three working interactive demonstrations (`DataJourney`, `AgentJourney`, `OpsSimulation`) that explain real engineering concepts without needing a live backend.
  - Real original photography (`public/images/photography/`, `data/photography-series.ts`) and authentic system screenshots (`public/images/systems/`, `public/images/case-studies/`).
  - Fast static baseline (`200 OK`, 1 canvas on home, zero blocking loading screen).

### What undermines the experience (Creative, UX & Emotional Gaps)
1. **Corporate / documentation-heavy visual tone:** The current dark `#090B0E` + `#171D25` boxy aesthetic reads like an internal enterprise manual rather than a memorable personal digital experience built by a creative technologist.
2. **Cognitive overload on first screen & home flow:**
   - Top navigation exposes 9+ interactive targets (`Raúl Mermans`, 6 nav links, `Search`, `EN/ES`).
   - The Hero shares Screen 1 with the 3D architectural building, floating callout lines, and a bottom disclaimer (`"Modelo ilustrativo, sin métricas en vivo..."`), diluting immediate human comprehension.
   - Scrolling down stacks 6 giant multi-heading discipline accordions + 6 mission accordions + 3 full-height interactive journeys + 4-column fact walls under every flagship project.
3. **Disconnected visual identity across routes:** Dark "Architecture" routes collide abruptly with legacy beige "Editorial paper" archive components (e.g., `CaseStudyNext` related-systems strip at the bottom of dark flagship case studies).
4. **Hidden creative identity:** Raúl's photography, creative direction, and experimental curiosity are relegated to a quiet text link at the bottom of the Practice section instead of being felt through the craft, typography, and interactions of the site itself.
5. **Underutilized Creative Lab:** Local AI / EVO X3 / HALO Control / creative coding / visual experiments have no dedicated living laboratory space.

---

## 2. Preservation & Migration Matrix

| Asset / Area | Classification | Rationale & Action Plan |
| --- | --- | --- |
| `data/project-evidence.ts`, `data/living-architecture.ts`, `data/cv.ts` | **KEEP** | Single source of truth for verified claims, stages, limits, and CV facts. Never regress factual integrity. |
| `lib/i18n.ts`, `lib/metadata.ts`, ES/EN App Router structure | **KEEP** | Bilingual reach (Spain/EU + international) and clean SEO metadata foundation. |
| CI & verification guards (`scripts/verify-*.mjs`, `lint-design-system.mjs`, Playwright/Axe) | **KEEP & REFINE** | Update token/contract checks once the approved S07 direction is implemented in S08+. |
| Original photography & authentic UI screenshots (`public/images/**`) | **KEEP & ELEVATE** | Core anti-AI-slop advantage. Give photography and real product UI museum-grade framing and prominence. |
| `lib/architecture/geometry.ts` + SVG/Three.js renderer | **REFINE / RELOCATE** | Valuable engineering craft, but remove from competing with the Hero headline; evolve according to chosen territory (A, B, or C). |
| `DataJourney`, `AgentJourney`, `OpsSimulation` | **REFINE / RELOCATE** | Keep the interactive logic and proof; stop stacking all 3 vertically on Home. Consolidate into flagship case studies, Lab, or a clean single-stage interactive exhibit. |
| Flagship case studies (`IRIS`, `Reeprov`, `HALO Control`, `Cortex Aion`, `Applied AI Operations`, `Open VS Code`) | **REBUILD (Presentation)** | Keep verified content; rebuild each as an individually art-directed experience starting with a real-world problem and progressive depth. |
| Navigation (`Header.tsx`, `Footer.tsx`) | **REBUILD** | Simplify to `Work · Lab · About · Contact` + immediate `CV`, `LinkedIn`, `GitHub`, `Search`, and `ES/EN`. |
| Home Page (`HomePage.tsx` + `ArchitectureExperience.tsx`) | **REBUILD** | Rebuild around the approved S07 creative direction with 3 progressive depth levels and zero visual noise. |
| `CaseStudyNext` legacy beige strip & `data-paper-tokens="remapped"` shims | **REMOVE** | Eliminate jarring theme collisions and legacy CSS remapping debt (`globals.css` 216KB + `case-study-new.css` 208KB). |
| `Services` 6-accordion wall on Home | **RELOCATE / REFINE** | Distill into clear, plain-language positioning on About/Contact or compact entry points without agency-template bloat. |
