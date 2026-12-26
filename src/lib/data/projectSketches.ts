import type { ProjectSketch } from '$lib/types/notebook';

/**
 * Architecture sketches, checked against each project's source on 2026-12-26.
 * Set `confirmed: false` for one drafted from the project card alone.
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
    slug: 'vmgen',
    title: 'vmgen',
    layer: 'devops',
    also: ['systems'],
    nodes: ['Project folder', 'vmgen up', 'Shared tools', 'Virtual machine', 'localhost'],
    edges: [['Project folder', 'vmgen up'], ['vmgen up', 'Virtual machine'], ['Shared tools', 'vmgen up'], ['Virtual machine', 'localhost']],
    confirmed: true,
  },
  {
    slug: 'os-ml',
    title: 'OS overhead in ML inference',
    layer: 'systems',
    also: ['ai'],
    nodes: ['PyTorch model', 'C engine', 'Native Linux', 'Linux VM', 'Bare metal'],
    edges: [['PyTorch model', 'C engine'], ['C engine', 'Native Linux'], ['C engine', 'Linux VM'], ['C engine', 'Bare metal']],
    confirmed: true,
  },
  {
    slug: 'vmsan-ui',
    title: 'vmsan UI',
    layer: 'systems',
    also: ['full-stack', 'web', 'devops'],
    nodes: ['Browser', 'Next.js server', 'Manager (root)', 'Firecracker'],
    edges: [['Browser', 'Next.js server'], ['Next.js server', 'Manager (root)'], ['Manager (root)', 'Firecracker']],
    confirmed: true,
  },
  {
    slug: 'document-copilot',
    title: 'Document Copilot',
    layer: 'ai',
    also: ['full-stack'],
    nodes: ['React UI', 'FastAPI', 'Hybrid search', 'Gemini agent', 'Citation check'],
    edges: [['React UI', 'FastAPI'], ['FastAPI', 'Gemini agent'], ['Hybrid search', 'Gemini agent'], ['Gemini agent', 'Citation check']],
    confirmed: true,
  },
  {
    slug: 'dispatcher',
    title: 'Dispatcher HOS & ELD',
    layer: 'full-stack',
    also: ['web'],
    nodes: ['React UI', 'Django API', 'Route lookup', 'Hours planner', 'Daily logs'],
    edges: [['React UI', 'Django API'], ['Django API', 'Route lookup'], ['Route lookup', 'Hours planner'], ['Hours planner', 'Daily logs']],
    confirmed: true,
  },
];
