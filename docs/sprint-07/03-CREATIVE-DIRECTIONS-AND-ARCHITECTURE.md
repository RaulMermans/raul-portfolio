# Sprint 07 — Gate C: Creative Directions, Experience Architecture, Flagships & Lab

---

## 1. Three Genuinely Distinct Creative Territories

| Dimension | A. The Digital Museum | B. The Living Machine | C. The Creative Universe |
| --- | --- | --- | --- |
| **Core Metaphor** | Editorial exhibition of intelligent systems | Precision architectural blueprint & kinetic instrument | Dual-surface personal studio & living R&D garden |
| **Primary Canvas** | **Light:** Warm Gallery Limestone (`#F4F2EC`) + Archival Plates (`#FAF8F4`) | **Dark / Blueprint:** Architectural Slate (`#0A1628`) + toggleable Drafting Cobalt (`#08327A`) | **Dual 50/50 Split:** Studio Charcoal (`#111214`) + Warm Studio Paper (`#FAF9F6`) |
| **Typography** | `Instrument Serif` (editorial display + italic emphasis) + `Geist` + `Geist Mono` | `Geist` (precision sans) + `Instrument Serif` italic lockups + `Geist Mono` coordinates | `Geist` + `Instrument Serif` italic emphasis + `Geist Mono` field notes |
| **Accent System** | Burnt Vermilion (`#B83B28`) + Graphite Ink (`#141413`) | Drafting Cyan (`#68A8E8`), Verified Sage (`#52C49B`), Quarantine Copper (`#D98254`) | Signal Ochre (`#C87D18`) + Pure Ink (`#111111`) |
| **Spatial Rhythm** | Framed horizontal exhibition rail + generous museum margins | Full-bleed calibrated drafting canvas + bottom floating instrument dock | Asymmetric 50/50 split hero flowing into modular Systems / Atelier garden |
| **Signature Interaction** | **Exhibition Tick-Bar Scrubber & 3-Level Depth Loupe** | **Interactive Blueprint & Failure-Rewind Dial** | **Physical `Systems / Atelier` Lens Switcher & Generative Aperture** |
| **Emotional Impression** | Cultured, timeless, deeply confident, zero tech-bro cliché | Technically arresting, tactile, precision-engineered | Warm, unmistakably human, proves creative + technical range immediately |

---

## 2. New Experience Architecture (All Three Directions)

### Navigation Model
- **Primary nav (4 items max):** `Work` · `Lab` · `About` · `Contact`
- **Persistent utility access (1 click from anywhere):** `CV`, `LinkedIn`, `GitHub`, `Search (⌘K)`, `ES / EN`.
- **No unconventional navigation gates:** Every visitor understands where to go immediately; no scroll hijacking, no loading screens.

### Three Levels of Progressive Depth (One Unified Site)
- **Level 1 — Immediate Comprehension (15–30 seconds):**
  - Who Raúl is (Applied AI Engineer, product builder, creative technologist), what he builds, and his strongest work — plain human language, zero buzzwords.
- **Level 2 — Exploration (1–3 minutes):**
  - Individually art-directed flagship stories, interactive simulations (clearly labeled as illustrative), Creative Lab experiments, and photography.
- **Level 3 — Technical Depth (Deep inspection):**
  - Architecture diagrams, evaluation corpora, failure/recovery traces, hardware constraints, maturity stage, documented limits, and public GitHub repositories.

---

## 3. Proposed Visual & Motion System (Anti-AI-Slop)

- **Motion principles (Emil Kowalski / Rauno inspired):**
  - Fast, physical, interruptible (`180–280ms` ease-out / spring physics).
  - Motion explains state change (scrubbing exhibits, rewinding a failed agent branch, flipping `Systems ↔ Atelier`), never decorative bounce or floating particles.
  - Strict `prefers-reduced-motion: reduce` parity: instant state swaps, zero continuous motion.
- **Strict Exclusions:** Zero purple-blue gradients, zero neon borders, zero fake terminals, zero decorative numbering or repetitive eyebrow labels, zero identical SaaS bento cards, zero fabricated telemetry.

---

## 4. Individually Art-Directed Flagship Project Concepts

| Flagship | Real-World Opening Problem | Interactive Concept (Illustrative, Never Misrepresented as Live Prod) | Progressive Technical Depth |
| --- | --- | --- | --- |
| **IRIS** | Knowledge work fragments across tools; autonomous agents drift without boundaries. | **Mission Routing Board:** Pick a realistic daily mission and watch the coordinator dispatch bounded specialists while stopping at a human boundary. | Specialist contracts, memory isolation, recovery semantics, public architecture repo. |
| **Reeprov** | When an AI agent fails, teams can't reproduce *why* or prove a fix didn't regress. | **Failure-Rewind Branch Comparator:** Step through a recorded run, inspect the failure frame, rewind to the branch point, and diff the corrected run. | Execution capture format, deterministic replay, evaluation corpus, `0.2.0-beta.1` limits. |
| **HALO Control** | Running local models across shared workstation hardware creates routing chaos and OOM risk. | **Workstation Load & Capability Router:** Switch workload profiles (coding, reasoning, idle) to see deterministic routing and evidence-labeled telemetry (`hardware-real` vs `synthetic`). | SQLite audit ledger, OpenAI-compatible runtime boundary, single-workstation scope limit. |
| **Open VS Code / Local AI Coding Agent** | Local coding models hallucinate edits without strict tool boundaries and test loops. | **Requirement → Plan → Diff → Verify Strip:** Scrub from a scoped coding task to tool calls, test execution, and verified pass/fail output. | 24-task read-only corpus + 30 deterministic coding benchmark, private prototype limits. |
| **Cortex Aion** | Business teams argue over conflicting dashboards while bad source rows silently corrupt KPIs. | **Quarantine Gate & Metric Lineage:** Toggle data-quality enforcement on/off to see how bad rows get quarantined instead of distorting revenue decisions. | Governed lakehouse layers, evidence-bound AI explanations, `0.9.0-rc.1` scope. |
| **Applied AI Operations** | Automating business actions with LLMs is dangerous without idempotency and approval gates. | **Draft vs. Approved Write Gate:** Inspect an AI-drafted operational action paused at a human approval checkpoint before any external write occurs. | Policy engine, idempotent write keys, audit trail, `1.0.0-rc.1` scope. |

---

## 5. The Creative Laboratory (`/lab`)

A dedicated living R&D space uniting Raúl's engineering curiosity and visual craft without requiring live backend servers:
- **Sanitized EVO X3 & HALO Benchmarks:** Versioned, reproducible JSON snapshots of local model throughput, quantization trade-offs, and memory budgets — zero private endpoints or live host telemetry exposed.
- **Interactive Creative Coding & WebGL Studies:** Lightweight generative visual experiments, shaders, and micro-interaction studies (inspired by Maxime Heckel & Jhey Tompkins).
- **Photography & Visual Direction:** Integrated as first-class visual essays and contact sheets rather than hidden in a footer link.
- **Technical Field Notes (Digital Garden):** Maggie Appleton–style honest notes tagged by maturity (`seedling`, `working-note`, `verified-system`).
