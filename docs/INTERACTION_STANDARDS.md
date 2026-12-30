# Interaction standards

## Rules

1. Content is readable before any script runs. No intro, tour, forced scroll or scroll hijacking.
2. Motion explains: a level opens to show what it holds, a packet moves along a real dependency, a proposal waits at the gate. If it explains nothing, remove it.
3. Hover previews, click or Enter commits. Only a committed choice moves the camera, and once it has moved in, hovering changes nothing. Everything available by pointer is available by keyboard and touch.
4. Moving content can be paused with a visible control.
5. The model is illustrative and says so. Never show invented live metrics.

## Spatial navigation

- **One state.** A visitor is at the whole, at a domain, at a part of it, or on a route (a problem or a system). `resolveView` in `lib/architecture/view.ts` turns that state into what both renderers show. Do not set emphasis anywhere else.
- **Every state has an address:** `#domain-<id>`, `#part-<domain>-<part>`, `#mission-<id>`, `#system-<id>`. Choices add to the history, so Back and Forward work.
- **There is always a way back.** The position bar names the place and leads up one level. Escape does the same.
- **The page scrolls normally.** Scrolling to another section changes what the structure shows. It never drives the camera frame by frame, and a drag with one finger scrolls.
- **On narrow screens** a tap on the structure explores it in place, and each open panel carries its own drawing.

## Camera

| Move | Limit |
| --- | --- |
| Entering or leaving a domain | 1.25 s, eased, can be interrupted at any moment |
| Pointer parallax | About 3° of yaw and 2° of pitch |
| Drag | 24° to each side, 9° down, 18° up. The next choice resets it |

The projection stays orthographic, so sizes remain comparable. No roll, no fly-through, no movement that delays reading. The SVG cannot turn and shows the same states by moving and enlarging.

## Information flows

| Tone | Meaning |
| --- | --- |
| Titanium | Raw, as it arrived |
| Blue | Being processed or decided |
| Green | Checked or approved |
| Copper | Held or failed |

A packet that reaches a gate waits, changes tone and continues. On a route only its own conduits carry packets. Tone is always repeated by position, shape or text.

## Demonstrations

Three deterministic demonstrations live in `lib/journeys` (calculation), `data/journeys.ts` + `data/ops-simulation.ts` (text) and `components/journeys` (page): the Data Journey, the Agent Execution Journey, and the OpsTwin-inspired Operational Scenario Simulation (`#ops-simulation`, also embedded in `/case-studies/opstwin`). Their contract:

1. Every figure on screen is calculated from the fixture by tested code. None is typed into the text.
2. Same input, same result. No model, no network, no clock and no randomness.
3. The page says that the data is synthetic and that no model runs.
4. A failure is reproducible, its cause can be found, and the correction changes one thing.
5. An action with consequences waits for the visitor and is written once.
6. The complete journey can be read as text without JavaScript.
7. The link to a real system repeats a claim listed in [PROJECT_EVIDENCE](PROJECT_EVIDENCE.md) and names its limit.

## Search

Header button, or Ctrl K and ⌘K. `components/search/searchIndex.ts` builds the index from the same data as the pages. New entries come from that data, never from a separate list.

## Rendering ladder

| Condition | Result |
| --- | --- |
| No JavaScript | Server-rendered SVG, native `<details>` |
| Reduced motion or Save-Data | SVG, scene never downloaded |
| No WebGL or software renderer | SVG |
| WebGL context lost | SVG at once, the scene again when the browser restores the context |
| Slow device | Pixel ratio falls to 1, then motion stops on a still frame |
| Otherwise | Three.js scene after the page is idle |

The scene is a dynamic import without textures, shadow maps or post-processing. It stops when off screen, hidden or paused.

## Performance budgets

| Measure (`/en/`) | Budget | Sprint 01.1 | Sprint 02 |
| --- | --- | --- | --- |
| JavaScript without the scene, gzip | 220 KB | 184 KB | 210 KB |
| Scene chunk, gzip, loaded when idle | 145 KB | 140 KB | 140 KB |
| HTML, gzip | 35 KB | 18 KB | 30 KB |
| Layout shift | 0.01 | 0 | 0 |
| Frames per second, at most | 60 while the view moves, 20 while flowing idle | 40 | 60 / 30 (Sprint 03: 60 / 20) |
| Canvas pixels, at most | 2.8 million, ratio at most 1.75 | Square stage | 4.6M (Sprint 03: 2.8M) |
| Draw calls while off screen | 0 | 0 | 0 |
| Per-frame layout reads / allocations | 0 | — | Sprint 03: cached label widths, pre-allocated stream lengths, dirty-flagged `layStreams` |

The page grew because of the parts, the problem explorer and two journeys in two languages. The full-screen canvas costs more pixels than the earlier square, which the pixel limit contains. Frame times on real graphics hardware have not been measured.

## Accessibility

- Canvas, drawing and labels are `aria-hidden`. The panels carry the content.
- A journey announces each step in a live region. Its records and steps are buttons with full names.
- Visible focus, 44px targets, AA contrast, one H1, sequential headings.
- The menu is a native popover: Escape, light dismiss and focus return come from the platform.
- Reduced motion removes transitions and smooth scrolling. The journeys then change from one state to the next at once.
- A colour never stands alone: held records also move aside, a duplicate has a dashed edge, a failed check says so.

## Verification

`tests/playwright/living-architecture.spec.ts` covers every row of the ladder except slow devices, plus keyboard use, addresses, history, routes, navigation, CV printing and axe. `journeys.spec.ts` covers the calculations, both journeys and search. Headless browsers use a software renderer, which the site refuses, so the WebGL test lifts that check explicitly. Test real hardware before changing the scene's cost.
