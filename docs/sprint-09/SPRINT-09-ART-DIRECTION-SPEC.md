# Sprint 09 — Art Direction Specification & Implementation Plan

**Baseline commit:** `b2fedbd` (`main`)
**Branch:** `sprint-09/visual-cohesion`
**North Star:** *Quiet confidence — make fewer things, but make them exceptional.*

## 1. Baseline Audit Summary (from `b2fedbd`)

- **Strengths preserved:** Unified `Geist` + `Geist Mono` typography across all 106 static pages, identical fixed `<Header>` (no `← Back` / `Buscar`) and monumental dark `<Footer>`, zero horizontal overflow on desktop/mobile, `0` dead hash anchors, clean Case Studies cinema slider, crisp About editorial split, and `0` Axe serious/critical issues.
- **Weaknesses targeted in Sprint 09:**
  1. **Hero visual noise:** The 5,200-star galaxy + dual orbital wireframes around the liquid-chrome `TorusKnot` risk reading as generic sci-fi rather than gallery-grade sculptural minimalism.
  2. **Blurred hero exit:** `.heroDissolve` uses a foggy black-to-white linear gradient strip that feels muddy instead of a crisp architectural dark-to-light spatial transition.
  3. **Duplicate dashboard screenshots:** Services tabs (`01`, `02`, `03`) literally reuse the exact same three screenshots (`FLAGSHIPS[0..2]`) shown directly above in Selected Work.
  4. **Overly technical Services copy:** Homepage service descriptions use engineering jargon (*"evaluación determinista"*, *"cuarentena de calidad"*, *"idempotent writes"*) instead of business-owner problem/outcome language.
  5. **Flagship visual clarity:** The 3 flagship plates benefit from a crisp mechanism-focused visual header/strip communicating *what each system actually does* (trace→fork→verify, sources→quarantine→metrics, draft→gate→approval) alongside authentic UI proof.
  6. **Duplicated Reeprov walkthrough:** `/case-studies/reeprov/` renders both `ReeprovArchitecture` (5 cards) and `ReeprovStoryStepper` (5 cards) back-to-back with overlapping copy. Replacing both with one evolving interactive execution-graph scene eliminates duplication and upgrades comprehension.
  7. **Professional credibility on homepage:** Hammam Al Ándalus, Perfumerías Primor, verified Open Source contributions, and IE/UAX education are currently only visible on `/cv/` and `/about/`. A compact 4-row editorial track-record strip bridges the gap without becoming a second CV.

## 2. Reference Principles Applied

| Reference | Principle Extracted | Application in Sprint 09 |
| --- | --- | --- |
| **paco.me / rsms.me** | Radical economy of copy, quiet authority | Compact 4-row Background strip; business-clear Services copy |
| **emilkowal.ski / rauno.me** | Restraint, tactile spring physics, zero gratuitous motion | Scroll-linked hero recess + architectural sheet rise (`useScroll` + `useTransform`) |
| **studiofreight / basicagency** | High-contrast dark-to-light editorial pacing | Crisp dark sculptural hero meeting `#F5F5F3` gallery canvas without blurry fog |
| **devouringdetails.com** | Mechanism-first visual storytelling | Single evolving SVG execution-graph scene for Reeprov (`INC-2041`: `1/5 → 5/5`) |

## 3. Hero Art Direction Prototypes (`/hero-lab/`)

1. **Direction A — Sculptural Minimalism (Selected Production Candidate):** Preserves the signature intertwined liquid-chrome `TorusKnot`, removes generic starfield/particles and orbital wireframes, refines studio key/rim/clearcoat lighting on pure obsidian `#07080B`, and links sculptural scale/depth to scroll progress.
2. **Direction B — Computational Sculpture:** Procedural interlocking concentric machined rings oscillating in deterministic phase ratios (representing bounded autonomous loops & governance gates).
3. **Direction C — Editorial Interaction:** Zero-WebGL typographic & architectural composition with a single pointer-reactive aperture gesture.

## 4. Rollback Plan

All Sprint 09 work lives on `sprint-09/visual-cohesion`. Rollback to baseline is a single `git revert` of the squash commit or restoring `b2fedbd` on `main`.
