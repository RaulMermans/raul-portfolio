# Sprint 01.1 qualification

Status, 27 December 2026: **partially qualified.** Two mandatory items are open: the CV sources and real graphics hardware.

| Item | State |
| --- | --- |
| Visual direction | Reviewed and improved, see below. Final approval is Raúl's |
| CV content and downloads | **Open.** The English and Spanish PDFs were not available. Pipeline and check are ready |
| Visual regressions | Reviewed one by one, no genuine regression |
| Dependencies | 19 advisories to 0 |
| Hardware | **Open.** Software rendering and emulation only |
| Theme consistency | Aligned where already dark, plan in [DESIGN_SYSTEM](DESIGN_SYSTEM.md) |

## Visual critique

Strong: identity, role and actions are readable at once. The structure is original and its positions carry meaning. Work states problem, evidence and limit.

Changed in this sprint: choosing a domain now moves the view in on its level; before, it only dimmed the others. Information enters from outside and an approved decision leaves, so the structure reads as part of a business. Blocks are shaded towards the plate they stand on. Labels stay readable where they cross the frame, and wide screens share one left edge.

Still weak:

- The hero is a text column beside a model. Clear, but a familiar composition.
- The structure ends with its section. Work and services do not yet connect back to it.
- A technical case study still opens on a light page after a dark index.
- Service pages keep long, repetitive sections from the earlier positioning.

## Visual baselines

Compared on the hosted Linux runner, old baseline against new capture, ignoring differences of up to 12 of 255 levels.

| Failing tests (each in English and Spanish, desktop and mobile) | Finding |
| --- | --- |
| `halo-control`, `bi-notebook-lab` (8) | Intentional: header and footer only |
| `iris`, `local-ai-coding-agent` (8) | Intentional: header and footer. Environment: small monospace labels inside the SVG diagram use another fallback font on the current runner |

No content change and no genuine regression in these 16. Other paper pages differ in header and footer, plus the renamed "Back to home" link on the creative page. The dark pages and the new CV are new designs and were reviewed as such. Photographs differ by an amount that is not visible, at most 0.11% of pixels above the threshold, because `sharp` 0.35 encodes them slightly differently.

The review of the dark pages did find three defects that no test caught. All are fixed: a service breadcrumb that stepped up and down on desktop (introduced in Sprint 01.1), long project names cut off in the case study index, and a stretched button on the apps index (both older). The first two now have tests.

One heading on the mobile creative case study moved by less than a pixel, with the same text and line breaks.

112 Linux screenshots were captured from commit `f39fd9f` (run 52099461950) after three rounds of review. Six did not change, four are new (the CV).

The first hosted run with these baselines passed but needed a retry for two tests. One was real: without WebGL, Three.js wrote console errors before the drawing took over. The scene now asks for the context itself. The other measured a page during a 0.15s resize transition and now waits for it.

The first screen of paper pages also varies by one or two levels, from the paper texture.

## Dependencies

The site is a static export. Nothing from Node.js runs in production, and image optimisation, Server Actions, `use cache` and `next/og` are not used.

| Packages | Highest severity | Exposure | Action |
| --- | --- | --- | --- |
| `next` | Critical | Server features only, not reachable in a static export. Development server on a developer's machine | 16.3.3 to 16.5.3 |
| `sharp` | High | Local image scripts, trusted input | 0.33 to 0.35.6 |
| `d3-color` through `react-simple-maps` | High | None, nothing imported it | Removed |
| `browserslist`, `picomatch`, `postcss-selector-parser`, `semver`, `source-map-js` | High | Build only, trusted input | Compatible update |
| `cross-spawn`, `brace-expansion`, `minimatch`, `ws`, `zod`, `typescript-eslint` (5 packages) | Critical | Development only | Compatible update |

`swiper`, `world-atlas`, `react-parallax-tilt` and `web-vitals` are also not imported. They have no advisories and were left for a separate clean-up.

## Hardware

Checked with software rendering or emulation: activation, pause, resize between 390px and 1920px, a tap on a level, context loss and recovery, reduced motion, missing WebGL. **Not checked:** frame times, GPU load, battery, heat, and touch on a real device.

To close this item, on a MacBook and one phone: load `/en/`, confirm `data-renderer="webgl"` on the stage, record ten seconds in the browser's performance panel in the overview and while opening three domains, and note the frame times, device and browser here. The scene is capped at 40 frames per second, so 25 ms per frame is the target.

## Deployment control

CI runs for pull requests and by manual dispatch and deploys nothing. Cloudflare Pages builds every pushed branch unless the commit message starts with `[CF-Pages-Skip]`. Keep that prefix on every commit that must not produce a public preview.
