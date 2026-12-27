# Content strategy

## Order of information

Problem, what the system does, how it works, why it matters, evidence, limit. A flagship project shows all of them. A domain shows summary, method, value, connections and systems. A listed project shows one sentence, its domains and its stage.

## Voice

- First person singular. "I", never "we".
- Plain first sentence, real terms second. Do not simplify the method; explain its purpose.
- State the limit next to the result.
- Avoid: cutting-edge, seamless, revolutionary, empower, unlock, end-to-end solutions, invented percentages, em dashes.

## Stages

| Label | Meaning |
| --- | --- |
| Public beta | Released publicly and usable, interfaces may change |
| Release candidate | Tagged as candidate in the repository, not yet a stable release |
| Prototype | Works on synthetic or sample data |
| Experimental | Research-grade, expected to break |
| Private system | Not public. Only a public architecture or description is shown |

Academic work and plans are named as such in text. A stage changes only with evidence.

## Commercial content

Open with the visitor's situation, then the response, then the service page. Accepted fields: AI systems and applications, data and business intelligence, workflow automation and integrations, custom internal software, AI reliability and governance, technical collaboration. No client claims, prices or outcomes that did not happen.

`ENGAGEMENTS` in `data/living-architecture.ts` already links each situation to domains and a service. The problem explorer on the home page reads it: goal, situation, response, the domains it takes in order, and the systems that show the approach. Those systems show how a problem is approached. Never word them as work done for a client.

## Demonstrations

Say what is synthetic before the visitor starts. Say "recorded", "rule" or "calculated" for what the page does, and keep "model" and "agent run" for real ones. Name what went wrong in business terms first ("€30 had already been refunded"), then the technical cause.

## Languages

Spanish is the default, English lives under `/en`. Every string is a `{ en, es }` pair in typed data, so a missing translation fails the type check. Translate the meaning and write Spanish as Spanish. Product names, stages in repositories and version numbers stay unchanged.

## CV

`data/cv.ts` feeds the page and its printed version. It contains only facts already public on this site or in public repositories. Employers and dates are omitted until Raúl supplies them.

The English and Spanish PDFs supplied by Raúl are the authoritative source. To add or update them:

1. Save them as `public/cv/raul-mermans-cv-en.pdf` and `public/cv/raul-mermans-cv-es.pdf`. Both or neither.
2. Bring `data/cv.ts` in line with them in both languages: titles, dates, education, certifications, skills, links. Check for private details (home address, phone number) before a PDF becomes public.
3. Compare page and PDF side by side, then run `npm run verify:cv -- --record`.

The download button appears once both files are recorded. From then on, `npm run verify:cv` fails in CI when the page data or a PDF changes without a new review.
