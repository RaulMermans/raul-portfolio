# Sprint 07 — Gate D & F: Technical Feasibility, A11y/Perf Strategy & Implementation Roadmap

---

## 1. Accessibility & Performance Engineering Strategy

| Target | Engineering Mechanism | Verification Gate |
| --- | --- | --- |
| **WCAG 2.2 AA** | Minimum `4.5:1` text contrast across all 3 territories, `44×44px` touch targets, semantic landmarks, full keyboard operation (`Tab`, `←/→`, `Escape`), visible focus rings, screen-reader live regions. | Automated `@axe-core/playwright` + manual keyboard audit on every route. |
| **LCP ≤ 2.5s (p75)** | Zero loading screens, zero mandatory intro animations, server-rendered HTML first paint, local self-hosted fonts (`Geist`, `Instrument Serif`, `Geist Mono`), `<Image priority>` on hero media. | Lighthouse / Web Vitals measurement on production build (`next build`). |
| **INP ≤ 200ms** | Lightweight React state for signature interactions, pure CSS/SVG transitions over heavy main-thread JS, lazy-loaded WebGL (`await import(...)`) only when viewport-visible and capable. | Playwright interaction timing + Chrome DevTools performance trace. |
| **CLS ≤ 0.1** | Explicit aspect ratios on all media frames and interactive stages, reserved layout slots, zero late-injecting banners. | Playwright layout-shift observer across desktop (`1440`) and mobile (`390`). |
| **Graceful Degradation** | Every interactive prototype works cleanly with **no WebGL**, **`prefers-reduced-motion: reduce`**, **mobile touch**, and **low-power hardware**. | Dedicated Playwright test matrix with `reducedMotion: 'reduce'` and disabled WebGL context. |

---

## 2. Technical Feasibility Assessment (Validated via `/sprint-07` Live Prototypes)

- **Stack Compatibility:** 100% compatible with existing Next.js 16 App Router, React 19, static/Cloudflare Pages export, and ES/EN localization. **Zero new runtime dependencies required for Sprint 07** (no gratuitous GSAP/R3F bloat until a chosen direction proves it needs them).
- **Prototype A (Exhibition Tick-Bar Scrubber & Depth Loupe):**
  - *Feasibility:* **High / Low Risk.** Pure React + CSS Grid + keyboard bindings. Zero WebGL cost, fastest LCP, effortless WCAG 2.2 AA compliance.
- **Prototype B (Blueprint Topology & Failure-Rewind Dial):**
  - *Feasibility:* **High / Medium Polish Cost.** Clean vector SVG blueprint + state machine delivers 60fps on every device without WebGL failure modes; optional progressive Three.js enhancement can layer cleanly on capable desktops in S09.
- **Prototype C (Dual-Surface `Systems | Atelier` Lens & Generative Aperture):**
  - *Feasibility:* **High / Low-Medium Risk.** CSS split layout + lightweight pointer-reactive SVG/Canvas field (static under `prefers-reduced-motion`). Requires careful responsive stacking on mobile (`< 900px`).

---

## 3. Dependency-Aware Implementation Roadmap (Post-Approval)

> **Important:** Production remains unchanged during Sprint 07. Execution begins only after Raúl explicitly approves a creative direction (Gate E).

- **Sprint 08 — Foundation & Visual System Migration**
  - Lock approved palette, typography, motion tokens, and simplified `Work · Lab · About · Contact` shell (`Header`, `Footer`, `⌘K` Search).
  - Retire legacy `data-paper-tokens="remapped"` shims and unify dark/light surface rules; update `lint:design-system` and `verify:experience-system` guards.
- **Sprint 09 — Home Experience & Signature Interaction**
  - Implement approved Home page (Level 1 + Level 2 progressive depth) and productionize the selected Signature Interaction with full keyboard, touch, no-WebGL, and reduced-motion fallbacks.
  - Refresh Playwright E2E + visual regression baselines (`desktop`, `tablet`, `mobile`, `ES/EN`).
- **Sprint 10 — Art-Directed Flagship Experiences**
  - Rebuild the 6 flagship project pages (`IRIS`, `Reeprov`, `HALO Control`, `Open VS Code`, `Cortex Aion`, `Applied AI Operations`) with their tailored problem-first interactive exhibits and verified evidence contracts.
- **Sprint 11 — Creative Laboratory (`/lab`), Photography Integration & Launch Qualification**
  - Launch `/lab` with sanitized EVO X3/HALO benchmark snapshots, creative coding studies, photography essays, and digital-garden field notes.
  - Final Core Web Vitals, WCAG 2.2 AA, SEO, and Cloudflare Pages export qualification before merge & deploy.

---

## 4. Gate E — Outstanding Creative Decisions Requiring Owner Approval

1. **Primary Creative Direction:** Choose **A (The Digital Museum)**, **B (The Living Machine)**, **C (The Creative Universe)**, or a specific **hybrid** (e.g., *Museum light palette + Living Machine rewind dial*).
2. **Default Canvas Polarity:** Light archival/museum default, Deep blueprint/dark default, or Dual-surface split (with or without a user light/dark toggle)?
3. **Signature Interaction Choice:** Which of the 3 live prototypes at `/sprint-07` feels most unmistakably *Raúl Mermans*?
4. **Role of Existing 3D Living Architecture:** Keep inside Territory B / `/architecture` lab exhibit, or replace on Home with the chosen signature interaction?
5. **Creative Lab Scope for V1 (Sprint 11):** Which initial 3–4 items should launch in `/lab` (e.g., EVO X3 sanitized benchmarks, 1–2 creative coding studies, 2 photography series, technical field notes)?
