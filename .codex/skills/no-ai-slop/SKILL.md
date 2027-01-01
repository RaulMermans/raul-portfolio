---
name: no-ai-slop
description: Strict permanent ban-list of AI-generated portfolio clichés, fake micro-widgets, self-congratulatory "Under the hood" cards, aspirant CTA walls, and layout defects for Raúl Mermans's portfolio. Consult before designing or editing ANY page.
---

# Anti-AI-Slop & Web Hygiene Rules (Non-Negotiable)

Every pattern below is **permanently banned** from this repository. Do NOT reintroduce them under any label, language, or variant.

## 1. Banned UI Blocks & Widgets

1. **No `"Bajo el capó"` / `"Under the hood"` / tech-stack spec cards:**
   - Never render a white rounded card listing `Framework: Next.js 16 · Movimiento: Framer Motion · Identidad: Emblema · Imágenes: 270 WebP`. Nobody cares how the portfolio is built on the homepage; let the craft speak for itself.
2. **No fake inline toggle boxes under project cards:**
   - Never place two tiny buttons inside a full-width white rounded card beneath a project showcase (e.g. `Ver fallo grabado (1/5) | Rebobinar y corregir (5/5)` with a one-line caption). Real interactive proof belongs inside the case study, not as awkward filler on the homepage.
3. **No `"Comentar o compartir este caso"` / 4-button SaaS CTA walls:**
   - Never put a generic closing CTA band with 4 boxy buttons (`Hablar de un proyecto similar | Ver CV | Ver repositorio | Copiar enlace directo`). The fixed `<Header>` and monumental `<Footer>` already provide Contact, CV, and GitHub on every page.
4. **No `"Sorpréndeme"` / `"Surprise Me"` gimmick buttons or empty hover-trail sandboxes.**
5. **No pill-chip sub-navigation bars (`border-radius: 999px`) or legacy beige strips (`#F1EEE6`)** colliding with the `#ECECEC` gallery canvas.
6. **No underlined `email ↗` lines, boxy footer buttons, coordinate/clock telemetry bars, cursor-glow spotlights, or stickman SVG gimmicks** in the Footer.
7. **No artificial rainbow iridescence, fake checkered Blender floors, or boxy grey pillars** in 3D WebGL scenes.

## 2. Banned Copy & Positioning

1. **Zero aspirant / job-seeker phrasing:**
   - Never write *"¿buscando perfil de Applied AI / Solutions Engineering?"*, *"hiring for..."*, *"open to roles"*, *"aspiring"*, or *"disponible para entrevistas"*.
   - Write as an active senior builder & creative technologist: concise, factual, grounded in real systems.
2. **Zero AI-slop headline styling:**
   - Never use `<em>` italics or accent-colored highlight words inside display headlines.
   - Never use generic marketing slogans (*"Unlock the power of AI"*, *"Building the future"*, *"Transforming ideas into reality"*).

## 3. Banned Layout & CSS Defects

1. **Never let global `section { min-height: 100vh }` stretch short content sections into giant blank white voids.** Always set `min-height: auto;` on content bands (`FlagshipCaseStudy`, service bands, editorial sections).
2. **Never switch a `position: sticky; top: var(--header-height)` bar to `position: relative` without resetting `top: 0`**, which pushes the bar downward over the next section's `<h2>` and slices the heading in half.
3. **Every anchor-targeted section MUST have `scroll-margin-top: calc(var(--header-height) + 1.5rem)`** so jump links never hide headings under the fixed header.
4. **Every route MUST pass `npm run audit:all-routes` with `0` issues** (including heading-collision checks, forbidden-text checks, and giant-void checks).
