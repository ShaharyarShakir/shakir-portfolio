import { redirect } from '@sveltejs/kit';
import { getAllPosts } from '$lib/utils/blog';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => getAllPosts().map(({ slug }) => ({ slug }));

export const load: PageLoad = ({ params }) => {
	redirect(308, `/notes/${params.slug}`);
};
