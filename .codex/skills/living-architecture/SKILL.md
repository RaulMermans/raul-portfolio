---
name: living-architecture
description: Change or extend the interactive structure on the Raúl Mermans home page, its SVG or Three.js renderer, its camera and motion, the data and agent journeys, the problem explorer or search, or add any other interactive visualization to the site. Covers geometry, view state, addresses, motion meaning, performance limits, fallbacks and accessibility.
---

# Living architecture

Read `docs/EXPERIENCE_ARCHITECTURE.md` (what the structure means) and `docs/INTERACTION_STANDARDS.md` (rules and rendering ladder) first.

## Invariants

1. `lib/architecture/geometry.ts` is the only geometry. SVG and WebGL both read it. Never adjust one renderer alone.
2. The ledger holds the content. A canvas never contains information that HTML does not.
3. The SVG is server-rendered and complete. WebGL is an upgrade that may never arrive.
4. Position, colour and motion have meanings. State the meaning of anything you add. If there is none, do not add it.
5. No invented telemetry. The model is illustrative and labelled as such.
6. `resolveView` in `lib/architecture/view.ts` decides what every choice shows. Camera poses come from `poseFor`, the drawing's pan and zoom from `framingFor`. Under WebGL the scene is picked by ray (`pick`), so the angle may change; labels must follow through `onFrame`.
7. Every new state needs an address in `selection.ts`, a way back and a keyboard path.
8. Every demonstration (`DataJourney`, `AgentJourney`, `OpsSimulation`) obeys the contract in `docs/INTERACTION_STANDARDS.md`. Figures come from `lib/journeys`, never from the text.
9. `three` stays behind the dynamic import in `ArchitectureStage.tsx`. No second animation or 3D library. Never read layout properties (such as `offsetWidth`) inside `onFrame` or allocate arrays per frame inside `scene.ts`.

## Budget

No textures, shadow maps or post-processing. Instanced prisms, one draw call per shape and structure. Dispose every geometry and material. The loop stops off screen, hidden or paused. Limits for size, pixels and frames: table in `docs/INTERACTION_STANDARDS.md`.

## Changing content

Edit `data/living-architecture.ts` in both languages. `Domain.parts` must match `PARTS` in the geometry, and each solid names its part. `connections` must match `RELATIONS` in meaning. Use `$evidence-verification` for every system or stage.

## Verify

- `npx playwright test living-architecture journeys` at both sizes.
- Look at the overview, each domain, one part, one problem and one system, in SVG and WebGL. Callouts must not cross the frame posts, in Spanish either.
- At 390px, open a domain and confirm its drawing appears in the panel. Tap the structure and confirm that labels stay inside the screen.
- Headless Chromium renders WebGL in software and the site refuses it. The test file shows how to lift that check. Say so when real hardware was not tested.
