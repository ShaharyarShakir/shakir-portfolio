import { env } from '$env/dynamic/private';
import { contact } from '$lib/data/contact';
import { fetchGitHub } from '$lib/services/github';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const prerender = false;

/** How long one answer is reused, so visitors never add up to GitHub's rate limit. */
const FRESH_SECONDS = 10 * 60;

export const GET: RequestHandler = async ({ url, platform }) => {
	// Without a token there is no calendar, so the page keeps its saved snapshot.
	if (!env.GITHUB_TOKEN) return json({ error: 'GITHUB_TOKEN is not set' }, { status: 503 });

	// The Workers types clash with the DOM ones the rest of the app uses.
	const cache = platform?.caches?.default as unknown as Cache | undefined;
	const key = `${url.origin}/api/github`;
	const cached = await cache?.match(key);
	if (cached) return new Response(cached.body, cached);

	try {
		const response = json(await fetchGitHub(contact.githubUser, env.GITHUB_TOKEN), {
			headers: { 'cache-control': `public, max-age=${FRESH_SECONDS}` },
		});
		await cache?.put(key, response.clone());
		return response;
	} catch (error) {
		console.error(error);
		return json({ error: 'GitHub did not answer' }, { status: 502 });
	}
};
