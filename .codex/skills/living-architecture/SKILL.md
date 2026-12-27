---
name: living-architecture
description: Change or extend the interactive structure on the Raúl Mermans home page, its SVG or Three.js renderer, its motion, or add any other interactive visualization to the site. Covers geometry, focus state, motion meaning, performance limits, fallbacks and accessibility.
---

# Living architecture

Read `docs/EXPERIENCE_ARCHITECTURE.md` (what the structure means) and `docs/INTERACTION_STANDARDS.md` (rules and rendering ladder) first.

## Invariants

1. `lib/architecture/geometry.ts` is the only geometry. SVG and WebGL both read it. Never adjust one renderer alone.
2. The ledger holds the content. A canvas never contains information that HTML does not.
3. The SVG is server-rendered and complete. WebGL is an upgrade that may never arrive.
4. Position, colour and motion have meanings. State the meaning of anything you add. If there is none, do not add it.
5. No invented telemetry. The model is illustrative and labelled as such.
6. Pan and zoom come from `framingFor`. A change of angle would separate the scene from the drawing that receives its clicks.
7. `three` stays behind the dynamic import in `ArchitectureStage.tsx`. No second animation or 3D library.

## Budget

No textures, shadow maps or post-processing. Instanced boxes, one draw call per material and structure, pixel ratio at most 2, 40 frames per second at most. Dispose every geometry and material. The loop stops off screen, hidden or paused.

## Changing content

Edit `data/living-architecture.ts` in both languages. `connections` must match `RELATIONS` in meaning. Use `$evidence-verification` for every system or stage.

## Verify

- `npx playwright test living-architecture` at both sizes.
- Look at overview and each focused domain in SVG and WebGL. Callouts must not cross the frame posts, in Spanish either.
- At 390px, open a domain and confirm its drawing appears in the panel.
- Headless Chromium renders WebGL in software and the site refuses it. The test file shows how to lift that check. Say so when real hardware was not tested.
