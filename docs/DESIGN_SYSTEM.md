# Design system

`styles/design-system.css` is the source of truth. This page explains the decisions behind it. When they differ, fix both in the same change.

## Two themes, one set of roles

Components consume semantic tokens (`--surface-*`, `--text-*`, `--accent`, `--border-*`, `--font-*`). A theme changes the values, never the roles.

| Theme | Where | Applied with |
| --- | --- | --- |
| Architecture (dark) | Home, header and footer on every page, CV, technical, about, services, case-study index, apps index | `data-theme="architecture"` |
| Editorial paper (light) | Case-study details, app details, photography, visuals, creative, legal | default |

The paper theme is the archive. Its pages keep their art direction until they are migrated (see [ROADMAP](ROADMAP.md)). Do not mix themes inside one `main`.

Some migrated pages still name paper primitives such as `--ink` and `--cream` directly. They carry `data-paper-tokens="remapped"`, which maps those names to the dark palette. Do not use it on new pages; remove it once a page uses semantic tokens.

### Migration plan

Older pages in the architecture theme also carry `data-type="migrating"`. It applies the type rules below (sentence case, one family, no tracked labels) to markup written for the paper theme.

| Order | Pages | State | What is left |
| --- | --- | --- | --- |
| 1 | Home, header, footer, CV | Native | Nothing |
| 2 | Technical, about, apps index, case-study index | Theme and type aligned | Remove numbering and eyebrows, centred titles, card tracks |
| 3 | Service pages | Theme and type aligned | Rewrite structure around problem, response, evidence |
| 4 | AI, software and data case studies, app details | Paper | Move to the theme one family at a time, keeping evidence and screenshots |
| 5 | Creative, photography, visuals, creative case studies | Paper, by design | Stay editorial under the shared header and footer |
| 6 | Legal | Paper | Move with step 4 |

Until step 4 is done, opening a technical case study from the dark index changes to a light page. That is the most visible remaining break.

## Architecture palette

| Token | Value | Role |
| --- | --- | --- |
| `--void` | #090B0E | Page |
| `--graphite` | #171D25 | Raised surfaces, media frames |
| `--titanium` | #E1E5EA | Primary text, primary action |
| `--titanium-soft`, `--titanium-muted` | #B4BDC8, #8D98A6 | Secondary and supporting text (AA on void) |
| `--intelligence` | #779CCB | Information in motion, active domain. `-bright` for text and focus |
| `--signal` | #75B5A1 | Checked, approved, released. `-bright` for text |
| `--fault` | #C98A6B | Held, failed, stopped. `-bright` for text. Only for the state of information, never for form errors or emphasis |

Blue, green and copper carry meaning. None is decoration, and state is always also written or drawn. No gradients as branding, no glow, no additional accent.

## Type

Geist for everything in the architecture theme and Geist Mono for versions and identifiers only. Both are served locally (`app/fonts`, OFL). Headings use weight 500, tight tracking and sentence case. Hierarchy comes from size and space, not from eyebrows, numbering or uppercase labels. The paper theme keeps Instrument Serif, Source Serif 4, Arial and Courier New.

## Layout and components

- Shared gutters, spacing scale, 44px targets and square controls apply to both themes.
- Rules separate rows. A framed surface holds a screenshot or nothing. Cards are not the default.
- One primary button per decision group (`.ui-button--primary`).
- Header: name, Back on interior routes, six destinations, Search, language. Below 1000px the CV stays visible beside a Menu button that opens a native popover, and Search is its last entry.
- Titanium fill marks the one thing the visitor has chosen: the active part, the followed record, a step number, the primary button.
- The home stage is the only full-bleed element. Text beside it stands on the void, not on a panel.
