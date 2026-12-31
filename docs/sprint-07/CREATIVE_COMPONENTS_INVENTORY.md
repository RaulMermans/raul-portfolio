# Creative Components — Source & License Inventory

Reusable motion & interaction primitives adapted into `components/motion/` (seed for Raúl Mermans's personal `creative-engineering-kit`). All primitives honor `prefers-reduced-motion: reduce`, require zero additional runtime dependencies beyond the existing `framer-motion` (`^12.35.0`), and avoid generic AI-slop effects.

| Local Component | Adapted From | Upstream Repo | License | Purpose in Living Architecture |
| --- | --- | --- | --- | --- |
| `components/motion/InView.tsx` | `components/core/in-view.tsx` | `github.com/ibelick/motion-primitives` (Julien Thibeaut) | MIT | Restrained viewport entrance (`y: 18 -> 0`, `once: true`) for Lusion-style project plates and photography mosaic. |
| `components/motion/ScrollProgress.tsx` | `components/core/scroll-progress.tsx` | `github.com/ibelick/motion-primitives` (Julien Thibeaut) | MIT | Hairline `1.5px` spring-damped progress bar pinned beneath the gallery header. |
| `components/motion/Magnetic.tsx` | `components/core/magnetic.tsx` | `github.com/ibelick/motion-primitives` (Julien Thibeaut) | MIT | Tactile spring-physics pointer attraction (`stiffness: 260, damping: 24`) on primary links and actions (desktop pointer only). |
| `components/motion/CursorPreview.tsx` | `components/core/cursor.tsx` + `@fancy/image-trail` pattern | `github.com/ibelick/motion-primitives` & `github.com/danielpetho/fancy` | MIT | Spring-tracked floating media preview when inspecting rows in the Technical Archive (`IRIS`, `HALO Control`, `OpsTwin`, etc.). |
| `components/motion/KineticTitle.tsx` | Text cursor-proximity kinetic pattern | `github.com/danielpetho/fancy` (Fancy Components) | MIT | Pointer-proximity spring typography on the opening monumental Hero (zero italics/highlights, reduced-motion safe). |
| `components/motion/GenerativeMark.tsx` | Parametric generative identity pattern | Original for Raúl Mermans (`RM`) | MIT (in-repo) | Modular architectural emblem that morphs parametrically with the active exhibition plate or project. |
| `components/motion/ImageTrailStage.tsx` | Cursor Image Trail pattern | Olivier Larose / `github.com/danielpetho/fancy` | MIT | Interactive Fujifilm photography reveal trail inside Outside Work / Photography (desktop pointer only, reduced-motion safe). |
