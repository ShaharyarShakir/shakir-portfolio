# Shaharyar Shakir: The Lab Notebook

**Sketch it. Build it. Ship it.** My portfolio, built as an engineer's lab notebook on graph paper.

**Live:** <https://portfolio.shaharyarshakir.workers.dev/>

## What's in the notebook

- A cover with an animated name and a chip that sketches itself
- About the author, and a seven-layer stack tower in 3D
- A pinned journey through seven figures on one 3D canvas, in pencil or comic print style
- Projects with architecture sketches, each with its own page
- Build log, certification stamps and a GitHub commit city
- Field notes written in Markdown, with an RSS feed
- A scratchpad terminal, a command palette (`Ctrl`/`Cmd` + `K`) and a recruiter summary (`T`, or `?mode=tldr`)
- Older versions of this portfolio, still browsable
- A contact letter, sent through Formspree
- Light and dark themes

The site is still being built, one feature at a time. Content that isn't ready yet is marked "to be added".

## Stack

| Part | Choice |
| --- | --- |
| Framework | SvelteKit 2, Svelte 5, TypeScript |
| 3D | Three.js through Threlte |
| Scrolling | Lenis and GSAP ScrollTrigger |
| Styling | Tailwind CSS 4 and one set of CSS variables, shared with the 3D materials |
| Hosting | Cloudflare Workers, with prerendered pages |
| Tooling | Bun, ESLint, svelte-check, Husky, GitHub Actions |

## Layout

```
src/
├── routes/          pages, RSS and sitemap
├── lib/
│   ├── notebook/    the sections of the notebook
│   ├── 3d/          figures and the stack tower
│   ├── data/        all content: projects, build log, credentials, contact
│   ├── services/    contact form sending
│   ├── types/       shared types
│   └── utils/       Markdown and blog loading
├── content/blog/    field notes in Markdown
└── app.css          design tokens
scripts/             GitHub data fetch and version archiving
static/versions/     built copies of older portfolios (generated)
docs/                design brief and reference pages
```

## Running it

```bash
bun install
bun run dev --port 5173
```

| Command | What it does |
| --- | --- |
| `bun run check` | Type check |
| `bun run lint` | ESLint |
| `bun run build` | Production build |
| `bun run deploy` | Build and deploy with Wrangler |
| `bun run github-data` | Refresh the saved GitHub snapshot, shown until `/api/github` answers (live data needs `GITHUB_TOKEN`) |

If a build fails because `.svelte-kit/cloudflare` is left over from an earlier one, delete that folder and build again.

CI runs lint, type check and build on pull requests into `main`.

## Archiving a version

Tag the commit you want to keep, then build it into `static/versions/<vN>/`:

```bash
scripts/archive-version.sh <git-tag> <vN>
```

It needs `bun`, `git` and `python3`. Then add the entry to `src/lib/data/versions.ts`.

## License

MIT © [Shaharyar Shakir](https://github.com/ShaharyarShakir)
