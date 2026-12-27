# Experience architecture

## Navigation

Architecture `/#architecture`, Work `/#work`, Services `/#services`, About `/about`, CV `/cv`, Contact `/#contact`. English lives under `/en`. All earlier routes remain: `/technical`, `/creative`, `/case-studies`, `/apps`, `/photography`, `/visuals`, `/services/*`. The home page and footer link to them.

Section anchors are public URLs. `/#domain-<id>` opens one discipline, for example `/en/#domain-reliability`.

## Home

| Section | Question it answers | Source |
| --- | --- | --- |
| Hero | Who is this and what do they do? | `components/architecture` |
| Architecture | How do the disciplines fit together? | `data/living-architecture.ts` |
| Work | What has been built, and how far is it? | same |
| Services | Which business situation does this help with? | same (`ENGAGEMENTS`) |
| Practice | Who is behind it? | `components/home` |
| Contact | What happens next? | `components/home` |

## The structure

A section drawing of a building. The position of each discipline is its explanation:

- **AI Infrastructure** is the foundation that carries the rest.
- **Data Engineering** is the level above it.
- **Agentic AI** and **Automation** share the working level. An approval gate stands between them.
- **Decision Intelligence** is on top, where a person decides.
- **AI Reliability** is the frame around every level, with a probe into each one.

Conduits show dependencies. Titanium is raw information arriving from the business, blue is information moving, green has been checked or approved. An approved decision leaves on the right: the structure is a system inside a business, not an object on its own.

Opening a domain moves the view in on its level (`framingFor` in the geometry). Both renderers share that pan and zoom, so the drawing stays the hit area of the scene.

```
data/living-architecture.ts      content, both languages
lib/architecture/geometry.ts     one geometry, relations and camera
  ├─ ArchitectureDrawing.tsx     SVG, server-rendered, always present
  └─ scene.ts                    Three.js, loaded later when it helps
ArchitectureStage.tsx            chooses the renderer, callouts, pause
ArchitectureExperience.tsx       hero, stage and ledger, focus state, hash links
```

The ledger beside the structure is the accessible version and holds all the content as native `<details>`. The drawing mirrors its state. On wide screens the structure stays in view while the text scrolls. On narrow screens each open discipline shows the drawing with its own level lit.

## Adding a system

1. Record the evidence in [PROJECT_EVIDENCE](PROJECT_EVIDENCE.md).
2. Add it to `SYSTEMS` with a stage and its domains.
3. Give it a case study or a public repository as destination.

It then appears under its domains without further code.
