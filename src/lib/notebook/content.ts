import { projects } from '$lib/data/projects';
import { projectSketches } from '$lib/data/projectSketches';
import { stack } from '$lib/data/stack';
import type { Layer } from '$lib/types/notebook';

export const entries = projects.map((project, i) => {
	const sketch = projectSketches.find((s) => s.title === project.title)!;
	return { ...project, ...sketch, no: String(i + 1).padStart(3, '0') };
});

export type Entry = (typeof entries)[number];

export const layerLabel = (id: Layer) => stack.find((l) => l.id === id)!.label;

/** Homepage sections, in order. Entry numbers follow this list. */
export const sections = [
	{ id: 'cover', label: 'Cover' },
	{ id: 'about', label: 'About the author' },
	{ id: 'stack', label: 'The stack' },
	{ id: 'journey', label: 'The journey' },
	{ id: 'projects', label: 'Selected entries' },
	{ id: 'logbook', label: 'Build log' },
	{ id: 'credentials', label: 'Stamps collected' },
	{ id: 'opensource', label: 'Commit city' },
	{ id: 'notes', label: 'Field notes' },
	{ id: 'scratchpad', label: 'Scratchpad' },
	{ id: 'notebooks', label: 'Older notebooks' },
	{ id: 'contact', label: 'Write to me' },
] as const;

export type SectionId = (typeof sections)[number]['id'];

export const entryNo = (id: SectionId) =>
	String(sections.findIndex((s) => s.id === id) + 1).padStart(3, '0');

export const formatDate = (date: string) =>
	new Date(date).toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'UTC',
	});
