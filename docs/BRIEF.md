# Portfolio brief: Shaharyar Shakir — "The Lab Notebook"

## Goal
Rebuild my portfolio in THIS folder (it contains my current portfolio). I'm a CS student and a DevOps, full-stack, AI, web, mobile, MLOps, and system software engineer. The site should make people say "this is what I was waiting for": crafted, interactive, technically impressive, never gimmicky or slow.

## Concept
An engineer's lab notebook. "Sketch it. Build it. Ship it." Everything first appears as a pencil sketch on graph paper, then "compiles" into a finished, rendered version with data flowing through it.

## Reference files (source of truth for look and behavior)
Open each in T3 Code's browser AND read its code before building that section. Rebuild them properly in SvelteKit; don't copy literally. Entry numbers inside them are placeholders: number entries in page order. All placeholder data in them (projects, numbers, achievements, dates) is fake.

| File | Section |
|---|---|
| docs/design-reference.html | Design system, cover hero, animated name, fig. 1 chip |
| docs/about-reference.html | About the author (polaroid) |
| docs/stack-reference.html | The stack tower (fig. 2) |
| docs/projects-reference.html | Selected entries (projects) |
| docs/logbook-reference.html | Build log (student milestones) |
| docs/credentials-reference.html | Stamps collected (achievements) |
| docs/opensource-reference.html | Commit city (GitHub contributions) |
| docs/fieldnotes-reference.html | Field notes (blog) |
| docs/scratchpad-reference.html | Scratchpad + "ask my notebook" AI |
| docs/notebooks-reference.html | Older notebooks (previous portfolios) |
| docs/contact-reference.html | Write to me (letter → envelope) |
| docs/recruiter-reference.html | Recruiter mode (TL;DR index card) |
| docs/404-reference.html | 404 (torn-out page) |

## Design rules
- Light mode: paper #f3f0e8, ink #1c1b19, graphite #5b5850, grid #dcd6c7, card #ebe6da, accent safety orange #d9481f. Certifications use ink blue #2b4bb0.
- Dark mode, "the notebook under a desk lamp at night": paper #17160f, ink #ece6d6, graphite #9b968a, grid #2a2820, card #201e16, accent #ff6a3d, blue #7d96ea. Warm, never neon.
- Fonts: Fraunces (headings), IBM Plex Sans (body), IBM Plex Mono (labels, metadata, code), Reenie Beanie for short handwritten margin notes only.
- Texture: graph-paper grid, accent margin line, rubber stamps, figure captions ("fig. 3 — …"), entry numbers, pencil hatching, torn edges, tape, paperclips. Accent used sparingly.
- The hero is full-viewport and cinematic at desktop sizes: oversized type, generous whitespace.
- AVOID AI-portfolio clichés: no neon green terminal look, no purple/blue gradients, no glassmorphism, no glowing blobs, no Inter/Space Grotesk/JetBrains Mono, no emoji icons.
- All colors from one set of CSS variables; the 3D materials read the same theme tokens.

## About me
- Name: Shaharyar Shakir ("Shaharyar" in friendly places). Initials: SS (favicon, stamps, wax seal, 3D finale), drawn as a pencil monogram.
- Title: DevOps · Full-Stack · AI · Web · Mobile · MLOps · Systems Engineer
- Tagline: "I sketch it, build it, and ship it, at every layer of the stack."
- Everything else comes from my CURRENT portfolio in this folder (see Step 0, step 5): bio, photo, university and graduation year, availability, email, GitHub, LinkedIn, projects, screenshots, skills, achievements, certifications, and resume.pdf.
- Not in the old site (I'll provide): domain [shaharyar.dev or other], coding-since date [YYYY-MM-DD], hosting [Vercel / Netlify / Cloudflare Pages], email service [Resend / Formspree], LLM provider for /api/ask [provider].
- Real content lives in src/lib/data/*.ts (about, stack, projects, buildlog, credentials, versions). Never invent achievements, numbers, dates, or experience. If something is missing, ask me.

## Stack
- SvelteKit + TypeScript only (no Astro), adapter-static, prerendered; serverless functions only for /api/ask and /api/contact.
- Threlte (Svelte for Three.js) + @threlte/extras, custom shaders for the pencil-sketch look (outlines, hatching, line wobble) and the transition to solid materials.
- GSAP + ScrollTrigger, Lenis smooth scrolling, Svelte transitions for micro-interactions.
- Tailwind CSS driven by the design tokens. mdsvex for field notes.

## Homepage, in order
1. **Cover** — animated name (pencil outline → ink → swoosh underline → SS stamp), tagline, availability line, fig. 1 chip sketching itself, DEPLOYED stamp. (design-reference)
2. **About the author** — developing polaroid, pencil-underlined bio, CURRENTLY sticky note, spec sheet. (about-reference)
3. **The stack** — seven-layer isometric tower: systems software → full-stack → web → mobile → ai → mlops → devops. Sketch, land, tick, pulse; click to inspect; clicking a layer flies the camera into that layer's figure. (stack-reference)
4. **The journey: fig. 1–7** — a pinned scroll section driven by one persistent Threlte canvas. Each figure is sketched in pencil, compiles into a rendered object, then comes alive, with a handwritten caption:
   1. Systems: CPU chip; data pulses along traces.
   2. Full-stack: server rack + database; request packets flow.
   3. Web + mobile: browser windows and phones showing my real project screenshots.
   4. AI: tokens flowing into a transformer; attention lines draw as text generates.
   5. MLOps: model versioned, containerized, moving through train → evaluate → deploy.
   6. DevOps: Kubernetes-style cluster; pods spawn, fail, self-heal. The commit city can appear here.
   7. Finale: the whole system as one connected diagram, stamped SHIPPED, forming "SS".
   Mouse/touch tilts the camera slightly; hovered parts show handwritten annotations. The canvas pauses when off-screen.
5. **Selected entries** — project cards with self-drawing architecture sketches, flip to case-study summary, filter chips; full pages at /projects/[slug]. (projects-reference)
6. **Build log** — student milestones (projects, hackathons, open source, courses, self-taught breakthroughs), newest first; stamps IN PROGRESS, BUILT, SHIPPED, LEARNED, MERGED, WON, INIT. (logbook-reference)
7. **Stamps collected** — achievements and certifications as stamps that open certificates with verify links. (credentials-reference)
8. **Commit city** — last 52 weeks of GitHub contributions, stats, top languages; data from a build-time script using GITHUB_TOKEN, rebuilt daily by a scheduled GitHub Action, never fetched from the browser. (opensource-reference)
9. **Field notes** — latest 3 notes as torn pages; /notes lists all; /notes/[slug] with margin-note components; RSS at /rss.xml. If I have no posts yet, hide this section until the first one exists. (fieldnotes-reference)
10. **Scratchpad** — commands, chips, history, Tab completion, easter eggs, and `ask` → /api/ask (RAG over src/lib/data, streamed, answers only from my content in first person, says when it doesn't know; rate limit, max length, spend cap, cached common answers, local fallback). (scratchpad-reference)
11. **Older notebooks** — bookshelf of previous versions (at least my current portfolio as v[N]), changelogs, `git checkout vN` links to /vN/. (notebooks-reference)
12. **Write to me** — letter → envelope → postmark → fly away; validation, honeypot, rate limiting, never lose the message on failure. (contact-reference)
13. **Footer** — page number, version, live "uptime since [year]" counter, links.

## Site-wide features
- **Light/dark**: follows the system by default, persisted, no flash on load; a desk-lamp switch toggle; `theme light|dark|auto` in the scratchpad.
- **Recruiter mode**: TL;DR button + T key, `?mode=tldr` shareable link, print-to-one-page. (recruiter-reference)
- **Command palette** (Ctrl/Cmd+K) with the same actions as the scratchpad.
- **/status page**: build time, bundle size, Lighthouse scores, last deploy and commit, written by CI on each deploy.
- **Small achievements** stamped in the margin for finding easter eggs.
- **404**: torn-out page with fuzzy route suggestions. (404-reference)
- **Older versions**: each archived at /vN/ with an injected banner "You're reading an older notebook (vN). Back to the latest →" and noindex.

## Performance and quality (non-negotiable)
- 60fps on a mid-range laptop: instancing, compressed textures, pause rendering when hidden or off-screen.
- HTML content readable instantly; 3D lazy-loads after first paint. No blank loading screens.
- Lighter scenes on low-end and mobile devices; 2D/SVG sketch fallback without WebGL.
- prefers-reduced-motion respected everywhere (final states, no scroll-driven camera).
- Accessible: semantic HTML, keyboard navigation, visible focus, aria labels, WCAG AA contrast in both themes. Lighthouse 90+ performance, 95+ elsewhere.
- SEO: meta tags, notebook-style Open Graph image, sitemap, robots.txt.

## DevOps (the repo is part of the portfolio)
- Multi-stage Dockerfile serving the static build with nginx.
- GitHub Actions: CI on PRs (lint, typecheck, build, Playwright smoke tests, Lighthouse CI); CD on main; daily scheduled rebuild for GitHub data.
- ESLint, Prettier, pre-commit hook. Secrets only in env vars (.env.example documents them; .env is gitignored).
- README: architecture overview, local setup, CI badges, "how to archive this version and start the next one".

## How to work

### Step 0: protect and extract (before building anything)
1. Inspect the folder: what the current portfolio uses, how it builds, and its git history (`git log`, `git tag`) for older versions.
2. Commit everything, tag the current state (e.g. `v[N]-legacy`), and create branch `rebuild`. Never force-push, rewrite history, or delete my files without asking. Keep docs/.
3. Build each previous version once into static/versions/vN/ with fixed base paths, and capture screenshots of each for the Older notebooks section.
4. Move the old source into legacy/ (or rely on the tags) so the root is clean for SvelteKit.
5. Extract my content from the existing portfolio: bio, photo, project names, descriptions, links, screenshots, skills, education, achievements, certifications, resume.pdf, and contact links. Copy assets into static/ and write the text into src/lib/data/*.ts. Use only what's actually there. Rewriting descriptions in the notebook voice needs my approval.
6. Map each project to a layer (systems, full-stack, web, mobile, ai, mlops, devops) and draft its architecture-sketch nodes and edges; mark guesses clearly for me to confirm.
7. Create a short CLAUDE.md summarizing the design rules and working rules from this brief.
8. Report: what you found, what you mapped where, what's missing or unclear (as a checklist), and your build plan. Wait for my approval.

### While building
- Run the dev server on a fixed port (`npm run dev -- --port 5173`) and keep it running.
- Use T3 Code's browser tools to check your own work after every meaningful change, side by side with the matching reference file: rendering, animations, both themes, desktop and mobile widths, console errors. Fix issues before reporting done.
- Treat annotated screenshots I send from the browser panel as precise bug reports.
- Dev-only debug overlay (backtick key): FPS, draw calls, current figure, Tweakpane controls for sketch speed, line wobble, camera speed, colors. `?fig=N` jumps to any 3D figure.
- Build order: setup + design tokens → data files → cover + about → remaining HTML sections one by one → 3D figures one at a time → scroll choreography → themes → AI ask + contact functions → extras → performance → CI/CD.
- After each section and each 3D figure, stop and show me before moving on.
- Commit after each working phase with a clear message.
- At the end: run the build and all tests, then give me a short summary and a checklist of everything I still need to personalize.
