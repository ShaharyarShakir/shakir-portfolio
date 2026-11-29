import { error } from '@sveltejs/kit';
import { getAllPosts, getPost } from '$lib/utils/blog';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => getAllPosts().map(({ slug }) => ({ slug }));

export const load: PageLoad = ({ params }) => {
	const post = getPost(params.slug);
	if (!post) error(404, 'Note not found');
	const all = getAllPosts();
	const index = all.findIndex((p) => p.slug === params.slug);
	return { post, next: all[(index + 1) % all.length] };
};
