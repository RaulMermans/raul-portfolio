# Sprint 07 — Anti-AI-Slop UX/UI Craft Playbook

Synthesized from practicing design engineers and UX leaders—**Rauno Freiberg** (*Devouring Details*), **Emil Kowalski** (UI craft & motion restraint), **Karri Saarinen** (Linear: *Design is a search*), and **Anthony Hobday** (*Visual design rules you can safely follow every time*)—and applied directly to Raúl Mermans's portfolio.

---

## 1. The 8 Unmistakable "AI Slop" Tells (and What Pros Do Instead)

| AI Slop Tell (LLM Statistical Average) | Why It Feels Generic | Pro UX/UI Practice |
| --- | --- | --- |
| **1. Uppercase tracked mono eyebrows everywhere** (`APPLIED AI · MADRID · 40.4168° N`) | Screams template metadata instead of human hierarchy. | Let **type scale, weight, and whitespace** create hierarchy (Emil Kowalski / Maggie Appleton). Use plain sentence case. |
| **2. Identical bordered card stacks / 3-column bento grids** | Wraps every thought in a box (`border + padding + shadow`) to fake structure. | Remove boxes. Use **hairline rules, alignment, and generous negative space**; reserve framed surfaces strictly for real photography or real software UI. |
| **3. Dead gray neutrals or pure `#000` / `#FFF`** | Harsh contrast and sterile bootstrap feel. | **Saturate neutrals slightly** (Anthony Hobday): tint light canvases warm limestone (`#F4F1EA`) and dark canvases deep warm charcoal or slate (`#141312` / `#0A1628`). Never use raw `#000000` or `#FFFFFF` for large surfaces. |
| **4. Synthetic abstract SVG/particle art in place of real material** | Concentric circles, glowing orbs, and floating nodes fail the *Template Test*—they could belong to any site. | Show **real material**: Raúl's actual photography (`/images/editorial-mountain.webp`, `/images/about/profile.webp`) and authentic system screenshots (`Reeprov`, `Cortex Aion`, `HALO Control`). |
| **5. High-contrast structural chrome** | Borders, dividers, and badges shout at the same volume as the headline. | **High contrast for primary content & actions only** (Hobday). Borders and secondary lines should barely whisper (`8–12%` opacity). |
| **6. Decorative numbering & fake telemetry** (`STEP 04 / 05`, `SYNC 99.4%`, `MODE 01`) | Looks like a sci-fi UI mockup instead of honest engineering. | Only display real, verifiable state (`Public beta 0.2.0-beta.1`, real failure-rewind branch labels). Never invent telemetry. |
| **7. Sluggish or decorative animations** | Animations that exist just to prove an animation exists slow users down. | **Fast, physical, interruptible motion** (`180–260ms`, strong ease-out `cubic-bezier(0.22, 1, 0.36, 1)` or springs, origin-aware transitions — Emil Kowalski). |
| **8. Passing the "Swap the Name" Template Test** | If swapping "Raúl Mermans" for any other engineer still works identically, the design has no soul. | Anchor every layout in Raúl's specific intersection: **governed AI engineering + commercial clarity + original photography & creative direction**. |

---

## 2. Self-Audit Applied to Our Own `/sprint-07` Prototypes

We audited our initial Gate D `/sprint-07` prototypes ruthlessly against the table above and removed these AI-generic tells:
- **Territory A (Digital Museum):** Removed uppercase tracked mono eyebrow (`APPLIED AI ENGINEER · ...`) and removed the boxed card around the depth explanation—text now breathes directly on warm saturated limestone (`#F4F1EA`) with hairline rules only.
- **Territory B (Living Machine):** Removed cliché GPS coordinates (`40.4168° N · 3.7038° W`), removed `STEP 4 / 5` chrome, and tuned custom ease-out transitions on the failure-rewind dial.
- **Territory C (Creative Universe):** Replaced the synthetic concentric-circle SVG on the left panel with **Raúl's real photography & real system UI** (switching smoothly with the `Systems | Atelier` lens), removed `MODE 01` eyebrow, and replaced the 3 identical bordered white cards on the right with an open, hairline-separated editorial index.
