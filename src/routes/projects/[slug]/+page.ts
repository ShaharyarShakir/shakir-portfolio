import { error } from '@sveltejs/kit';
import { entries as projects } from '$lib/notebook/content';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => projects.map(({ slug }) => ({ slug }));

export const load: PageLoad = ({ params }) => {
	const index = projects.findIndex((p) => p.slug === params.slug);
	if (index < 0) error(404, 'No such project');
	return { project: projects[index], next: projects[(index + 1) % projects.length] };
};
