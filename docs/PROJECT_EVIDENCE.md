# Project evidence

What the site may claim about each system, and where that claim comes from. Reviewed on 30 December 2026 against public repositories and this site's case studies.

**Single source of truth in code:** `data/project-evidence.ts` holds the typed evidence record for every flagship and supporting system (name, summary, business problem, capabilities, architecture domains, technologies, evidence, verified metrics, engineering decisions, limitations, maturity, release info, and last verification date). `data/living-architecture.ts`, the six flagship case studies (`components/case-studies/FlagshipCaseStudy.tsx`), the Business Mission Explorer, Search, and CV references all derive from it. Update this register and `data/project-evidence.ts` together.

| System | Stage | Domains | Public evidence | Do not claim |
| --- | --- | --- | --- | --- |
| Reeprov | Public beta 0.2.0-beta.1, Apache-2.0 | Reliability, Agents | [Repository](https://github.com/RaulMermans/Reeprov): `docs/CAPABILITIES.md`, `docs/testing/S13-acceptance.md` (synthetic incident, 1 of 5 to 5 of 5) | Production success rate, adoption. The published SDK packages are still 0.1.0-beta.1 |
| Cortex Aion | Release candidate 0.9.0-rc.1 | Decision, Data, Agents | [Repository](https://github.com/RaulMermans/cortex-aion): CI for workflows, statistics, backup and recovery. Began as academic work, kept in `docs/ACADEMIC_FOUNDATIONS.md` | Real customers or data. The repository has no licence file. A public demo is prepared, not deployed |
| Applied AI Operations | Release candidate 1.0.0-rc.1, MIT | Automation, Reliability, Agents | [Repository](https://github.com/RaulMermans/applied-ai-operations): injected-instruction test with a small local model | npm availability, use by others |
| IRIS | Private system | Agents, Automation | Case study, [public architecture](https://github.com/RaulMermans/IRIS-OS) | Availability of the private system |
| HALO Control | Private system | Infrastructure, Reliability | Case study, [public architecture](https://github.com/RaulMermans/AMD-HALO-Control). One supervised single-host pilot, November 2026 | Production readiness, multi-host operation |
| Open VS Code | Private system | Agents, Infrastructure | Case study "Local AI Coding Agent" | A public repository or release |
| Virtual Insanity | Experimental 0.6.0a1, Apache-2.0 | Agents, Automation | [Repository](https://github.com/RaulMermans/virtual-insanity): 30% (6 of 20) on the Hugging Face Agents Course evaluation, fully local | A general benchmark position |
| OpsTwin | Prototype, MIT | Decision | Case study, [repository](https://github.com/RaulMermans/OpsTwin) | Use in a real operation |
| DemandOS | Prototype | Decision, Data | Case study, [repository](https://github.com/RaulMermans/demand-OS). Synthetic records | Accuracy on real demand |
| Relay | Private beta | Data | Case study, [repository](https://github.com/RaulMermans/Relay) | Customers |

Screenshots in `public/images/systems/` are unmodified frames from the public repositories (converted to WebP). They show recorded test runs and synthetic data.

## Roles and demonstrations

The home page gives each system one sentence per domain (`roles`). Checked on 27 December 2026 against these sources:

| Statement | Source |
| --- | --- |
| Cortex Aion lakehouse: 105,275 = 1,500 duplicates + 103,093 accepted + 682 quarantined, October 2026 | `docs/ACADEMIC_FOUNDATIONS.md`. Historical academic dataset, one execution, not part of the current application |
| Cortex Aion agent cites only evidence retrieved by the application | `docs/SECURITY.md`, `docs/ARCHITECTURE.md` |
| Applied AI Operations stops before writing, binds the approval to the exact content and runs it once | `docs/capabilities.md` |
| Reeprov: 1 of 5 to 5 of 5 after branching | `docs/testing/S13-acceptance.md`, synthetic incident INC-2041 |
| Virtual Insanity works in an isolated desktop | README: optional, offline, not general computer use |
| IRIS, HALO Control, Open VS Code | `data/independent-systems.ts` and the public architecture repositories |

The two journeys use fixtures written for this site. They illustrate the method and are not evidence for any system.

## CV

Education, exchange, marketing team and commercial experience come from the About page. The Hugging Face certificate (22 December 2026) comes from the Virtual Insanity repository. The technology list names tools found in the repositories above. **Missing:** employment dates, employers and an official PDF. Do not infer them.

## Adding evidence

1. Prefer a public file or test over a description. Link the file.
2. Write the limit in the same row as the result.
3. If it cannot be checked publicly, label it private or leave it out.
4. Never publish hosts, credentials, employer systems or screenshots of private data.
