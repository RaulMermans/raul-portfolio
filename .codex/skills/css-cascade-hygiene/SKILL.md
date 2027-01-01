---
name: css-cascade-hygiene
description: Prevents global CSS rules (min-height 100vh, 44px touch minimums, overflow-x hidden, and next/image fill wrappers) from silently breaking local components, sticky layouts, slider controls, and section vertical rhythm. Consult before writing or auditing any CSS module or layout.
---

# Global CSS Cascade & Hit-Target Hygiene

Recurring frontend bugs almost never come from complex logic — they come from silent collisions between global stylesheet rules and local component geometry. Follow these four structural laws on every component and page.

## 1. Separate Touch Target from Visual Geometry

Global accessibility rules often enforce `min-width: 44px; min-height: 44px` on `<button>` elements.
- **Failure mode:** Applying visual background/dimensions directly to a small control (carousel dot, pagination bar, toggle indicator) turns a 4px hairline indicator into a giant 44×44 square block and causes mobile horizontal clipping.
- **Rule:** Keep the interactive `<button>` transparent (`background: transparent; padding: 0; border: 0; display: inline-flex; align-items: center; justify-content: center;`) sized as a clean hit box, and draw the actual visual indicator inside `::after` (or a dedicated inner `<span>`).

## 2. Never Inherit Global `section { min-height: 100vh }`

- **Failure mode:** Short editorial bands, FAQ blocks, service sections, or case-study subsections inherit `min-height: 100vh` from global stylesheets, creating 300px–500px blank voids beneath every section and inflating page length by thousands of pixels.
- **Rule:** Reserve `100svh` strictly for intentional full-viewport stages (homepage hero, full-screen cinema cover). Every content page wrapper MUST explicitly declare:
  ```css
  .page section {
    min-height: auto;
  }
  ```

## 3. Use `overflow-x: clip`, Never `overflow-x: hidden` on Sticky Ancestors

- **Failure mode:** Setting `overflow-x: hidden` on `html`, `body`, `<main>`, or a section wrapper silently disables `position: sticky` in every browser, making sticky narratives, index rails, and scroll-linked sidebars scroll away like static blocks.
- **Rule:** Always use `overflow-x: clip` on global containers (`html`, `body`) and `overflow: visible` on sticky-parent sections. Never pair `position: relative` with a leftover `top: var(--header-height)` offset (reset `top: 0` when un-sticking a bar so it never overlaps the next `<h2>`).

## 4. Deterministic `next/image fill` Containers

- **Failure mode:** `<Image fill />` inside a `<span>` or grid cell without explicit `position: relative` and a locked height/aspect-ratio either collapses to `0px` or escapes its parent card.
- **Rule:** Every wrapper around `<Image fill />` MUST declare:
  - `position: relative;`
  - `display: block;`
  - `overflow: hidden;`
  - an explicit `aspect-ratio` (e.g. `16 / 10`, `4 / 5`) or fixed height, plus a matching dark/neutral fallback `background`.
