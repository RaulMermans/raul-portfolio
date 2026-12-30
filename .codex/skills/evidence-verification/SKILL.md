---
name: evidence-verification
description: Check and record claims about Raúl Mermans projects, stages, results, CV facts and commercial offers before they appear on the site. Use when adding or editing a project, metric, status, screenshot, credential or service description.
---

# Evidence verification

`docs/PROJECT_EVIDENCE.md` is the register. Stage definitions are in `docs/CONTENT_STRATEGY.md`.

1. Find the primary source: a file, test, release or certificate. A README sentence without support is a description and not evidence.
2. Check the source now. Versions and stages change, and the register can be old.
3. Write the claim with its conditions: sample size, synthetic data, one machine, one user.
4. Put the limit next to the result, on the page as well.
5. Update the register (`docs/PROJECT_EVIDENCE.md`), `data/project-evidence.ts` (which feeds `data/living-architecture.ts`, flagship case studies, mission explorer, search and CV references), and any supporting case study together, in both languages.

CV facts come from the PDFs Raúl supplies. Follow the CV steps in `docs/CONTENT_STRATEGY.md` and run `npm run verify:cv`.

Never publish: invented adoption, clients, testimonials, benchmarks or deployments; employer names (except in the CV, when Raúl's own CV states them) or internal systems; hosts, credentials or private data in screenshots; a stage higher than the evidence. If a fact is missing, leave it out and report it.
