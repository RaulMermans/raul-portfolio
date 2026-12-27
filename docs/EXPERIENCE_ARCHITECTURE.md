# Experience architecture

## Navigation

Architecture `/#architecture`, Work `/#work`, Services `/#services`, About `/about`, CV `/cv`, Contact `/#contact`. English lives under `/en`. All earlier routes remain: `/technical`, `/creative`, `/case-studies`, `/apps`, `/photography`, `/visuals`, `/services/*`. The home page and footer link to them.

Section anchors are public URLs, and so is every state of the structure: `/en/#domain-reliability`, `/en/#part-data-checks`, `/en/#mission-trust`, `/en/#system-reeprov`, `/en/#data-journey`, `/en/#agent-journey`. Search in the header leads to all of them.

## Home

| Section | Question it answers | Source |
| --- | --- | --- |
| Hero | Who is this and what do they do? | `components/architecture` |
| Architecture | How do the disciplines fit together? | `data/living-architecture.ts` |
| Services | Which problem sounds like mine, and what does it take? | same (`ENGAGEMENTS`) |
| Journeys | Does the method hold when I try it? | `data/journeys.ts`, `lib/journeys` |
| Work | What has been built, and how far is it? | `data/living-architecture.ts` |
| Practice | Who is behind it? | `components/home` |
| Contact | What happens next? | `components/home` |

## The structure

A section drawing of a building. The position of each discipline is its explanation:

- **AI Infrastructure** is the foundation that carries the rest.
- **Data Engineering** is the level above it.
- **Agentic AI** and **Automation** share the working level. An approval gate stands between them.
- **Decision Intelligence** is on top, where a person decides.
- **AI Reliability** is the frame around every level, with a probe into each one.

Each domain has a form of its own, and each form consists of the parts that its panel explains:

| Domain | Form | Parts |
| --- | --- | --- |
| Infrastructure | Heavy racks and cooling fins on the largest plate | Compute, inference, runtime |
| Data | Uneven sources, portals, a wall of checks, drums, one record held aside | Sources, transformation, checks, storage |
| Agents | An octagon with a coordinator, specialists around it and a visible edge | Coordinator, specialists, tools, boundary |
| Automation | One long rail through a gate | Trigger, steps, approval, action |
| Decision | Metrics, a model, bars of different height and one slab | Metrics, model, scenarios, decision |
| Reliability | The frame, its probes and a recorded run that branches at the failure | Capture, trace, replay, evaluation |

Conduits show dependencies. Tones and motion are defined in [INTERACTION_STANDARDS](INTERACTION_STANDARDS.md). An approved decision leaves on the right: the structure is a system inside a business, not an object on its own.

## Three ways in

1. **A discipline.** The camera moves in on its level, lifts away what stands above it and names the parts.
2. **A problem.** The structure lights the domains it takes, numbered in order, with the conduits between them.
3. **A system.** The same route view, with the role it plays in each domain, its evidence and its limit.

```
data/living-architecture.ts      content, both languages
lib/architecture/geometry.ts     one geometry, relations and camera
  ├─ ArchitectureDrawing.tsx     SVG, server-rendered, always present
  └─ scene.ts                    Three.js, loaded later when it helps
lib/architecture/view.ts         what each choice shows, camera blending, picking
selection.ts                     state of the visit and its addresses
ArchitectureStage.tsx            chooses the renderer, labels, drag, pause
ArchitectureExperience.tsx       hero, panels, problems, system card, history
```

The ledger beside the structure is the accessible version and holds all the content as native `<details>`. The drawing mirrors its state. On wide screens the structure stays in view while the text scrolls. On narrow screens each open discipline shows the drawing with its own level lit.

## Adding a system

1. Record the evidence in [PROJECT_EVIDENCE](PROJECT_EVIDENCE.md).
2. Add it to `SYSTEMS` with a stage and its `roles`: one sentence per domain, in the order information takes through it.
3. Give it a case study or a public repository as destination.

It then appears under its domains, in search and with its own address, without further code.
