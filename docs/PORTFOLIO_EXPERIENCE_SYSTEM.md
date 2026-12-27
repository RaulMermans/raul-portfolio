# Portfolio experience system

Entry point to the rules behind every public page. Each topic has one document.

| Topic | Document |
| --- | --- |
| Purpose and positioning | [VISION](VISION.md) |
| Themes, palette, type, components | [DESIGN_SYSTEM](DESIGN_SYSTEM.md) |
| Navigation, home page, structure | [EXPERIENCE_ARCHITECTURE](EXPERIENCE_ARCHITECTURE.md) |
| Copy, stages, languages, CV | [CONTENT_STRATEGY](CONTENT_STRATEGY.md) |
| What may be claimed, with sources | [PROJECT_EVIDENCE](PROJECT_EVIDENCE.md) |
| Motion, rendering, accessibility | [INTERACTION_STANDARDS](INTERACTION_STANDARDS.md) |
| Status and next work | [ROADMAP](ROADMAP.md) |

Implementation: `styles/design-system.css`. Agent workflow: `.codex/skills/portfolio-experience-system/SKILL.md`. Page contracts: `.codex/skills/portfolio-page-architecture/references/page-contracts.md` and `.codex/skills/portfolio-case-study-system/references/case-study-contracts.md`.

## Quality gate

A visual change passes a source review and a rendered review:

1. Semantic tokens and shared primitives, no local system.
2. The route and one other consumer of the changed primitive, at desktop and 390px. Also 360px for dense pages.
3. No horizontal overflow, clipped text, header collision or unreachable control.
4. Keyboard, focus, reduced motion and contrast.
5. Claims match PROJECT_EVIDENCE.
