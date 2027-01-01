---
name: editorial-grid-and-rhythm
description: Enforces symmetric grids with zero orphan cells, eager loading for key visual interludes, single-family typographic restraint, and work-first openings across portfolio indexes, case studies, and service landings.
---

# Editorial Grid Symmetry, Media Readiness & Restraint

High-craft portfolios feel effortless because every proportion, image load, and typographic scale is intentional. Apply these four conceptual checks before shipping any page or section.

## 1. Zero Orphan Grid Cells

- **Failure mode:** Placing 3 related projects or 3 photography series into a fixed 2-column grid leaves a glaring empty 4th quadrant that looks unfinished.
- **Rule:** Match grid geometry to real item cardinality:
  - For 3 items: use `repeat(3, minmax(0, 1fr))` or `repeat(auto-fit, minmax(18rem, 1fr))` on desktop, collapsing cleanly to 1 column on mobile.
  - For asymmetric editorial mosaics (e.g. 1 lead + 2 paired items): keep paired rows strictly balanced (`1fr 1fr`) with identical aspect ratios (`16 / 10`).

## 2. Eager Media for Key Narrative Beats

- **Failure mode:** Relying on default `loading="lazy"` on full-bleed photographic interludes or bottom-of-page related-system cards leaves solid black rectangles during fast scrolling or full-page visual audits.
- **Rule:**
  - Above-the-fold hero portraits/covers: `priority`.
  - Full-bleed editorial interludes and end-of-page related-work thumbnails: `loading="eager"` with explicit `sizes`.
  - Reserve `loading="lazy"` only for long multi-dozen-frame photo archive streams where progressive loading is genuinely needed.

## 3. Single Typographic Voice & Title-Case Authority

- **Failure mode:** Mixing serif headings (`Instrument Serif`, `Source Serif`), shouty 44px ALL-CAPS card titles, or stray accent colors (`--intelligence-bright` blue eyebrows) across subpages turns a cohesive site into a Frankenstein.
- **Rule:**
  - Use ONE primary typeface (`Geist`) for all display, heading, UI, and prose text, and `Geist Mono` exclusively for compact technical metadata.
  - Keep card and section titles in natural sentence/title case (`text-transform: none`) with tight negative tracking (`-0.025em` to `-0.05em`). Let scale, weight, and spacing — not uppercase or decorative color — establish hierarchy.

## 4. Work-First Openings

- **Failure mode:** Burying photography or project galleries under oversized multi-line intros, eyebrow tags (`01 / COLLECTION`), item counters (`03 SERIES`), and black corner badges (`01 / 03`).
- **Rule:** On gallery and project index routes, center a single clean title and bring the actual visual work directly into the first viewport. Every chrome element above the work must justify its pixels.
