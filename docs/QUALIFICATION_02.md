# Sprint 02 qualification

Status, 27 December 2026: see the table. Baseline: commit `7493d78`, the published result of [Sprint 01.1](QUALIFICATION_01_1.md).

| Item | State |
| --- | --- |
| Spatial navigation, domain and system routes | Complete, tested in both languages |
| Data and agent journeys | Complete, calculated and tested |
| Problem explorer and search | Complete |
| Keyboard, reduced motion, no WebGL, no JavaScript | Tested |
| Real graphics hardware and phones | **Open.** Software rendering and emulation only |
| CV documents | **Open.** The current English and Spanish PDFs have not been supplied |

## Before and after

| Sprint 01.1 | Sprint 02 |
| --- | --- |
| Six levels made of similar boxes | Six forms, each made of the parts its panel explains |
| Fixed angle, pan and zoom | Camera that turns, moves in, follows the pointer and can be dragged |
| Structure beside the text, inside a square | Structure across the whole screen, text moves past it |
| One state with an address: an open domain | Domain, part, problem and system, with Back and Forward |
| Commercial situations as a separate list | Problems light their route through the structure |
| Projects listed under domains | A system shows its role in each domain, its evidence and its limit |
| Explanations only | Two journeys that fail and are corrected in front of the visitor |

## References

Studied for principles, not appearance: Vercel Fluid, Dagster, MotherDuck, React Flow, Bartosz Ciechanowski, Maxime Heckel, Bruno Simon and Lusion. Lusion showed only its loading screen here. Stripe and Linear loaded without their styles, so only their text and structure could be studied.

What was taken from them: one manipulable demonstration says more than a list of features; one idea at a time beside the mechanism it explains; the scene can be the navigation if ordinary navigation stays.

## Rendering decisions

- The scene stays orthographic. Sizes remain comparable and the drawing remains an exact equivalent.
- The scene is picked by ray against the solids, because the drawing cannot turn with it.
- The canvas fills the screen under a pixel limit, and lines up with the text column through the stage it measures.
- The header is 99.5% opaque over the structure. Behind a fully opaque bar, Chromium's software compositor cut the bottom of the canvas by the height of the bar.
- An old rule for touch screens removed `transform` from every touched element, which would have thrown labels and records out of place. It no longer applies inside the architecture theme.

## Performance

Measured in this order: Sprint 01.1, Sprint 02. Local headless Chromium with software rendering, median of three runs.

| Measure, `/en/` | 01.1 | 02 |
| --- | --- | --- |
| Largest contentful paint, desktop | 472 ms | 552 ms |
| Largest contentful paint, phone size, processor slowed four times | 564 ms | 796 ms |
| JavaScript including the scene, gzip | 324 KB | 351 KB |
| Memory after 24 changes of domain and five changes of size | 10 MB, stable | 10 MB, stable |
| Draw calls per second while off screen | 0 | 0 |

These figures compare the two versions with each other. They do not predict a real device. With software rendering the larger canvas also keeps the processor busier than before (blocking time 0.6 s to 2.1 s on desktop). Graphics hardware does this work elsewhere, but that is an expectation and has not been measured. Budgets: [INTERACTION_STANDARDS](INTERACTION_STANDARDS.md).

## Visual comparison

Every reference image was captured again on the hosted Linux runner and compared with the version from Sprint 01.1 before it was accepted.

- Home: new content and layout, in both languages and sizes.
- CV: one changed sentence, the description of data engineering, which is shared with the home page.
- All other pages on wide screens: only the header, which now contains Search.
- All other pages at phone size: identical, pixel for pixel. Two pages differed by 2 of 255 brightness steps in one line of text. That is renderer noise, so their earlier images were kept.

The comparison also showed that Chromium leaves everything below 16,384 pixels blank in a full-page capture, so the end of long phone pages had never been checked. Those pages now get a second reference image.

## Tests

The full browser suite runs on the hosted runner at desktop and phone size: behaviour, both languages, keyboard, addresses, accessibility rules, reduced motion, no WebGL, no JavaScript, and reference images. The hosted run of the commit that carries this report is the authority. A local run cannot pass the 16 image tests in `positioning-parity`, because its fonts differ.

The suite found four faults in this sprint, all corrected in the product and not in the test: a chosen domain lost its place when panels moved the page, search could not be reopened at once with the keyboard, records jumped when touched, and the header lost its solid colour on pages without the structure.

## Critique

Strong: the first screen says who, what and how to go on, and the structure is recognisable at once. Moving in on a level explains something each time. The journeys make a claim that a visitor can try to break.

Still weak:

- Opening a technical case study from the home page still leads to a light page in the older style.
- Four flagship systems lead to repositories and have no case study on the site.
- On a phone the structure is a view to visit, not a constant companion.
- Service pages keep their earlier, longer texts.
