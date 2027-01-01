---
name: portfolio-cohesion-system
description: Enforces visual cohesion, balanced proportions, anti-AI-slop restraint, unified fixed Header/Footer across all 30+ routes, and a repeatable Playwright verification loop for Raúl Mermans's portfolio.
---

# Portfolio Cohesion, Proportions & Repetition System

Use this skill on EVERY frontend change to guarantee the site feels like one cohesive, minimal, museum-grade digital object—never a Frankenstein or AI-slop prototype.

## 1. Unified Visual System (Zero Frankenstein)

Every public route (`/`, `/en`, `/about`, `/cv`, `/case-studies/*`, `/photography/*`, `/services/*`, `/technical`, `/apps`, `/visuals`, `/privacy`, `/terms`) shares ONE typography & surface grammar:
- **Typography (STRICT SINGLE FAMILY):** `Geist` (`--font-geist`) for ALL display, heading, UI, and prose text; `Geist Mono` (`--font-geist-mono`) for technical metadata only. NEVER mix serif (`Instrument Serif`, `Source Serif`), `Bebas Neue`, or `Arial` on subpages.
- **Canvas:** `#F5F5F3` (`--surface-page`)
- **Elevated plates:** `#FFFFFF` (`--surface-raised`, `border-radius: 12px–16px`)
- **Dark media stages & closing poster footer:** `#0A0B0E` (`--surface-inverse`)
- **Ink:** `#0E0F12` primary, `#44464C` secondary, `#585B63` muted (all WCAG AA ≥ 4.5:1)
- **Hairlines:** `1px solid rgba(14, 15, 18, 0.11)`
- **Fixed Shell:** Identical permanently fixed `<Header>` (`data-hidden="false"`, no `Search` clutter) and identical monumental giant-name `<Footer>` on EVERY route without exception.

## 2. Proportions Contract

- **Shared container width:** `max-width: 78rem` with consistent horizontal gutters (`--section-inline-padding`).
- **Balanced media aspect ratios:**
  - Lead flagship showcase: `21 / 10` (`max-height: 36rem`, `object-fit: contain` on `#111214`)
  - Paired flagship showcases: `16 / 10` (`object-fit: contain` on `#111214`)
  - Photography mosaic: balanced 2-row `[1 col][2 cols]` / `[2 cols][1 col]` with uniform row heights (`clamp(18rem, 30vw, 26rem)`). Never leave an empty trailing grid cell.
- **No stretched micro-controls:** Never place small toggle buttons inside a full-width white rounded box beneath a project card.

## 3. Anti-AI-Slop & Human Voice Rules

Always combine this skill with `.codex/skills/no-ai-slop/SKILL.md`.
- **No italics (`<em>`) or colored highlight words** inside display headlines.
- **No amateur/aspirant copy** (*"If you're hiring..."*, *"buscando perfil de..."*, *"Open to roles"*). Write with direct senior builder authority.
- **No gadget clutter** (no `"Bajo el capó"` tech-stack cards, no fake inline toggle boxes under projects, no `"Comentar o compartir este caso"` 4-button CTA walls, no `"Sorpréndeme"` buttons).
- **No `100vh` blank voids** on short content sections and **no sub-nav overlap** over section headings (`top: 0` when `position: relative`).
- **Real material only:** Original Fujifilm photography and authentic system screenshots.

## 4. Repeatable Verification Loop (Mandatory After Every UI Change)

Run this exact loop until `Issues found: 0`:
1. `npm run verify:experience-system`
2. `npm run lint:design-system`
3. `npm run verify:route-registry`
4. `npm run type-check`
5. `npm run audit:all-routes` (30 routes × desktop `1440×900` + mobile `390×844` = 60 Playwright checks: fixed header, unified giant footer, `0` broken images, `0` console errors, `0px` overflow, `0` H1/mini-nav heading collisions, `0` forbidden AI-slop copy).
6. Visually inspect desktop & mobile screenshots before reporting done.
