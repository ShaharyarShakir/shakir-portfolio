# The Lab Notebook

Rebuild of this portfolio as an engineer's lab notebook. "Sketch it. Build it. Ship it."
`docs/BRIEF.md` is the spec; `docs/*-reference.html` define look and behaviour. Read the matching
reference before building a section. Placeholder data in the references is fake.

`.gemini/Agents.md` describes an earlier "Day ↔ Night" idea. The brief replaces it.

## Content
- Contact details and the site URL live only in `src/lib/data/contact.ts`. Import them; never retype a value.
- Real content only, from `src/lib/data/`. Never invent achievements, numbers, dates or experience; ask.
- Rewriting existing text in the notebook voice needs approval first.
- Don't show empty slots or "to be added" on the live site; leave the part out until it has content (2026-12-26).
- Case studies are written from each project's source, never from memory; Shaharyar reviews them in the pull request (2026-12-26).
- The resume is separate from the hobby projects here; don't suggest adding them to it (2026-12-26).
- The commit city updates itself from `/api/github` (cached 10 minutes); `github.json` is the fallback (2026-12-11).
- Projects: only the ones in `projects.ts`. A tiny kernel is in progress; Shaharyar will add it later.
- Current phase: the rough site is live; features are added one at a time.
- The site is at the `workers.dev` address in `contact.ts`; there is no custom domain (2026-12-05).
- The chip figure is on the cover only; systems in the journey has its own figure (2026-12-05).

## Design
- Light: paper #f3f0e8, ink #1c1b19, graphite #5b5850, grid #dcd6c7, card #ebe6da, accent #d9481f, cert blue #2b4bb0.
- Dark: paper #17160f, ink #ece6d6, graphite #9b968a, grid #2a2820, card #201e16, accent #ff6a3d, blue #7d96ea.
- Fraunces (headings), IBM Plex Sans (body), IBM Plex Mono (labels, code), Reenie Beanie (short margin notes only).
- One set of CSS variables, shared with the 3D materials. Accent used sparingly.
- No neon terminal, purple/blue gradients, glassmorphism, glowing blobs, Inter/Space Grotesk/JetBrains Mono, emoji icons.
- 3D figures have two styles, pencil and comic print (halftone, heavy ink, misregistration, on twos, short glitch tears that move but never flash), with a switch; comic is the default. Own colours only, no film characters or artwork.
- Projects are drawing sheets with a title block, one at a time with an index below; no sketchbook or rings (2026-12-11).
- Section spacing is deliberately tight and the cover is not forced to full height (Shaharyar, 2026-11-29).
- 60fps, readable before 3D loads, reduced motion respected, WCAG AA in both themes.
- Photo: `static/images/avatar-cutout.png` (transparent) over a theme token.

## Working
- `main` is the live site. Never merge into it or push to it; Shaharyar merges every pull request (2026-12-05).
- One feature at a time: a branch from `origin/main`, then a pull request into `main`. `rebuild` is merged and no longer used.
- Never force-push, rewrite history or delete files without asking.
- Package manager: bun only; commit `bun.lock`, no other lockfile. Dev server: `bun run dev --port 5173`.
- After each section and each 3D figure, stop and show it. Check it in the browser against its reference.
- Commit after each working phase. Checks: `bun run check`, `bun run lint`, `bun run build`.
- `bun run build` fails if `.svelte-kit/cloudflare` is left from an earlier build; delete that folder first.
- Old versions: `scripts/archive-version.sh <tag> <vN>` writes `static/versions/vN/` (generated; don't edit).
