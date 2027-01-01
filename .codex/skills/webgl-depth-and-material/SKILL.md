---
name: webgl-depth-and-material
description: Standards for 3D WebGL hero compositions, physical specular materials, dark-stage header contrast, and mandatory computer-vision screenshot verification before shipping visual changes.
---

# Real 3D Depth, Physical Materials & Visual Proof

Interactive 3D and dark editorial stages only elevate a portfolio when they look physically grounded, legible, and verified in a real browser.

## 1. True 3D Volumetric Depth Over Flat 2D Backdrops

- **Failure mode:** Placing a flat 2D purple/blue GLSL gradient or nebula plane behind a 3D mesh makes the entire hero look fake, synthetic, and reminiscent of generic AI templates.
- **Rule:** Build depth from genuine 3D spatial layers:
  - Deep obsidian void (`#08090C`) with real camera parallax orbit.
  - Volumetric 3D particle/starfield structures distributed across true `(x, y, z)` depth (e.g. tilted spiral arms + subtle foreground bokeh particles).
  - Smooth bottom gradient dissolve into the next light gallery band (`#F5F5F3`) so section transitions feel continuous rather than harsh horizontal cuts.

## 2. Sculptural Silhouette & Physical Lighting

- **Failure mode:** Flat-shaded primitives, neon glows, or muddy low-contrast metals that disappear into dark backgrounds.
- **Rule:** Use physically based materials (`MeshPhysicalMaterial` with controlled roughness, metalness, and clearcoat) lit by a deliberate studio rig (key light, cool rim light, warm counter-fill) so specular highlights carve out the sculpture cleanly against dark space.

## 3. Context-Aware Dark-Stage Header Contrast

- **Failure mode:** A shared fixed `<Header>` over a dark hero loses its logo on `:hover` (turning dark ink `#0E0F12` on a `#08090C` background) or renders active links in dark text.
- **Rule:** Whenever the header sits over a dark stage (`data-over-dark="true"`), explicitly scope `:hover`, `:focus-visible`, and `[aria-current="page"]` states for both the brand mark and nav links to high-contrast `#FFFFFF`, transitioning cleanly to frosted `#F5F5F3` + `#0E0F12` once scrolled past the dark stage.

## 4. Mandatory Computer-Vision Gate

- **Failure mode:** Shipping CSS, WebGL, or layout edits based only on `tsc`, `eslint`, or source code reading — missing giant empty voids, broken hover contrast, oversized buttons, or collapsed thumbnails.
- **Rule:** Never declare any visual, 3D, or layout change complete without:
  1. Rendering the affected route(s) in headless Chromium at both desktop (`1440×900`) and mobile (`390×844`).
  2. Visually inspecting the actual PNG screenshots with image-reading tools before committing.
  3. Confirming `0` non-Geist fonts, `0px` horizontal overflow, `0` console errors, and balanced section heights.
