# Interaction standards

## Rules

1. Content is readable before any script runs. No intro, tour, forced scroll or scroll hijacking.
2. Motion explains: a level opens to show what it holds, a packet moves along a real dependency, a proposal waits at the gate. If it explains nothing, remove it.
3. Hover previews, click or Enter commits. Only a committed choice moves the view; hovering never does. Everything available by pointer is available by keyboard and touch.
4. Moving content can be paused with a visible control.
5. The model is illustrative and says so. Never show invented live metrics.

## Rendering ladder

| Condition | Result |
| --- | --- |
| No JavaScript | Server-rendered SVG, native `<details>` |
| Reduced motion or Save-Data | SVG, scene never downloaded |
| No WebGL or software renderer | SVG |
| WebGL context lost | SVG at once, the scene again when the browser restores the context |
| Slow device | Pixel ratio falls to 1, then motion stops on a still frame |
| Otherwise | Three.js scene after the page is idle |

The scene is a dynamic import, capped at 40 frames per second and at pixel ratio 2. It has no textures, shadows or post-processing. It stops when off screen, hidden or paused.

## Accessibility

- Canvas and drawing are `aria-hidden`. The ledger carries the content.
- Visible focus, 44px targets, AA contrast, one H1, sequential headings.
- The menu is a native popover: Escape, light dismiss and focus return come from the platform.
- Reduced motion removes transitions and smooth scrolling.

## Verification

`tests/playwright/living-architecture.spec.ts` covers every row of the ladder except slow devices, plus keyboard use, hash links, navigation, CV printing and axe. Headless browsers use a software renderer, which the site refuses, so the WebGL test lifts that check explicitly. Test real hardware before changing the scene's cost.
