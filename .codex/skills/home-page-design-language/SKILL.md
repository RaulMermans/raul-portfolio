---
name: home-page-design-language
description: Use the Raúl Mermans home page as the visual reference for the architecture theme when implementing or reviewing its components, or when a routed portfolio task needs to compare typography, surface, hierarchy and rhythm with the live home page.
---

# Home page design language

`$portfolio-experience-system` is the entrypoint. This skill describes what the rendered home page looks and feels like, so that other architecture-theme pages stay related to it. Tokens live in `styles/design-system.css`, reasons in `docs/DESIGN_SYSTEM.md`, and the structure itself in `$living-architecture`.

## What to recognise

- One continuous void surface. Sections are separated by space and thin rules, not by alternating backgrounds.
- Large Geist headings in sentence case, weight 500, tight tracking, two lines at most on desktop. They make a statement and are not labels.
- Asymmetric columns: a heading or name on the left, explanation or evidence on the right.
- Rows with rules for comparable things. A frame only around real screenshots.
- Titanium for text and the single primary action. Blue for the active domain. Green for released or approved.
- Plain labels beside content ("Problem", "Evidence", "Limit"). No eyebrows, no counters, no uppercase tracking, no badges.

## What breaks it

Card grids with equal weight, glow or gradient accents, glass panels, icons as decoration, mono text as atmosphere, a second accent colour, more than one primary button in a group, and motion that explains nothing.

## Check

1. Compare the changed page with the home page at 1440px and 390px.
2. Confirm one H1, sequential headings, AA contrast on the rendered surface, 44px targets and no horizontal overflow.
3. Finish with `$impeccable-interface` and `$verify-rendered-ui`.
