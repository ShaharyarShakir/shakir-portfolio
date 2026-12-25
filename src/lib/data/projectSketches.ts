import type { ProjectSketch } from '$lib/types/notebook';

/**
 * Architecture sketches. Until `confirmed` is true, an entry is a guess
 * drafted from the project card, not from the source code.
 */
export const projectSketches: ProjectSketch[] = [
  {
    slug: 'crux',
    title: 'Crux',
    layer: 'systems',
    also: [],
    nodes: ['crux.toml', 'Registry', 'Resolver', 'Lockfile', 'Fetch + verify', 'CMake / Meson'],
    edges: [['crux.toml', 'Resolver'], ['Registry', 'Resolver'], ['Resolver', 'Lockfile'], ['Lockfile', 'Fetch + verify'], ['Fetch + verify', 'CMake / Meson']],
    confirmed: true,
  },
  {
    slug: 'os-ml',
    title: 'OS overhead in ML inference',
    layer: 'systems',
    also: ['ai'],
    nodes: ['PyTorch model', 'C engine', 'Native Linux', 'Linux VM', 'Bare metal'],
    edges: [['PyTorch model', 'C engine'], ['C engine', 'Native Linux'], ['C engine', 'Linux VM'], ['C engine', 'Bare metal']],
    confirmed: false,
  },
  {
    slug: 'vmsan-ui',
    title: 'vmsan UI',
    layer: 'systems',
    also: ['full-stack', 'web', 'devops'],
    nodes: ['Browser', 'Next.js server', 'Manager (root)', 'Firecracker'],
    edges: [['Browser', 'Next.js server'], ['Next.js server', 'Manager (root)'], ['Manager (root)', 'Firecracker']],
    confirmed: false,
  },
  {
    slug: 'document-copilot',
    title: 'Document Copilot',
    layer: 'ai',
    also: ['full-stack'],
    nodes: ['React UI', 'FastAPI', 'pgvector', 'OpenAI', 'Supabase'],
    edges: [['React UI', 'FastAPI'], ['FastAPI', 'pgvector'], ['FastAPI', 'OpenAI'], ['FastAPI', 'Supabase']],
    confirmed: false,
  },
  {
    slug: 'dispatcher',
    title: 'Dispatcher HOS & ELD',
    layer: 'full-stack',
    also: ['web'],
    nodes: ['React UI', 'Django API', 'Mapbox', 'ELD log generator'],
    edges: [['React UI', 'Django API'], ['React UI', 'Mapbox'], ['Django API', 'ELD log generator']],
    confirmed: false,
  },
];
