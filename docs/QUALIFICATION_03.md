# Sprint 03 qualification

Status, 30 December 2026. Baseline: commit `f77fd5f` (merge of Sprint 02, `86ddfe3` / `dad7605`).

| Item | State |
| --- | --- |
| Centralized project evidence (`data/project-evidence.ts`) | Complete, wired across architecture explorer, homepage, flagships, missions, search and CV |
| Six flagship engineering case studies | Complete in EN and ES, native Living Architecture dark theme, each with distinctive interactive architecture |
| Technical case-study & app-detail dark theme migration | Complete; creative, photography and visuals retain independent editorial paper art direction |
| Interactive business simulation (`#ops-simulation`) | Complete, deterministic 8-hour shift model on homepage and inside OpsTwin case study |
| Business Mission Explorer & four commercial service pillars | Complete in EN and ES, native Living Architecture theme |
| Mobile spatial integration (`mobileDomainBar`) | Complete, tested at 390×844 with zero horizontal overflow |
| Performance recovery (software WebGL TBT) | Recovered: 355 ms median desktop TBT under forced SwiftShader WebGL (down from ~2,100 ms in Sprint 02) |
| Real graphics hardware and phones | **Open.** Software rendering and emulation only |
| Authoritative CV PDFs (EN & ES) | **Open.** English and Spanish PDFs have not been supplied yet; `npm run verify:cv` pipeline verified and ready |

## Verdict

`LIVING_ARCHITECTURE_SPRINT_03_COMMERCIAL_INTELLIGENCE_QUALIFIED` (conditional on two external dependencies documented above: supplied EN/ES CV PDFs and physical device hardware profiling).

## Performance comparison

Measured on `/en/` in headless Chromium (median of 3 runs):

| Measure | Sprint 01.1 | Sprint 02 | Sprint 03 |
| --- | --- | --- | --- |
| Largest contentful paint, desktop | 472 ms | 552 ms | 148 ms (SVG) |
| Largest contentful paint, mobile 4× CPU | 564 ms | 796 ms | 172 ms (SVG) |
| Desktop TBT, forced software WebGL | ~600 ms | ~2,100 ms | **355 ms** (`[349, 355, 578]`) |
| Mobile 4× CPU TBT | — | — | 180 ms |
| Cumulative layout shift (CLS) | 0 | 0 | 0.0000 |
| Draw calls off screen | 0 | 0 | 0 |

### Optimizations applied in Sprint 03

1. **Zero per-frame layout reflow:** Cached part label widths in `ArchitectureStage.tsx` on view/resize changes instead of reading `plate.offsetWidth` inside `onFrame`.
2. **Zero per-frame array allocations:** Pre-allocated `Float32Array` segment lengths and cached total/turn distances on every `Stream` in `components/architecture/scene.ts`.
3. **Dirty-flagged conduit updates:** `layStreams()` now runs only when a level `lift` or stream `strength` changes.
4. **Deferred initial draw & bounded pixel/FPS budgets:** Deferred first WebGL draw to the animation loop, capped `MAX_PIXELS` at 2.8M (`MAX_PIXEL_RATIO = 1.75`), and set idle packet flow to 20 fps (60 fps while moving).

## Automated verification summary

- `npm run type-check`: passed (0 errors)
- `npm run lint`: passed (0 errors, 0 warnings)
- `npm run build`: passed (105/105 static routes generated)
- `npm run verify:export`: passed
- `npm run verify:cloudflare-pages`: passed (1,353 files, 191.0 MiB)
- `npm run verify:experience-system`: passed
- `npm run verify:route-registry`: passed
- `npm run verify:project-taxonomy`: passed (21 case studies, 5 canonical services)
- `npm run lint:design-system`: passed
- `npm run test:experience-guards`: passed
- `npm run verify:cv`: passed (reports PDFs not yet supplied)
- `npm run verify:canonical`: passed
- Playwright Chromium (desktop + mobile): `sprint03-commercial`, `accessibility` (axe-core), `journeys`, `services-images`, `experience-invariants`, and breadcrumb alignment all passed.
