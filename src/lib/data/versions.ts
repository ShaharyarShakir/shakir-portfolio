import type { NotebookVersion } from '$lib/types/notebook';

/** Newest first. Built by scripts/archive-version.sh; changes summarised from git history. */
export const versions: NotebookVersion[] = [
  {
    id: 'v2',
    title: 'SvelteKit space portfolio',
    date: '2026-08-18',
    tag: 'v2-legacy',
    url: '/versions/v2/',
    screenshot: '/images/versions/v2.png',
    changes: [
      'Moved from a single-page app to SvelteKit file-based routing',
      'Added a Three.js ambient background',
      'Added toasts and SEO metadata',
      'Deployed to Cloudflare',
    ],
  },
  {
    id: 'v1',
    title: 'Svelte single-page portfolio',
    date: '2026-06-16',
    tag: 'v1-legacy',
    url: '/versions/v1/',
    screenshot: '/images/versions/v1.png',
    changes: [
      'Home, about, projects, blog and contact pages',
      'Markdown blog with syntax highlighting',
      'Light and dark theme',
    ],
  },
];
