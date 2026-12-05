import { SITE_URL } from '$lib/data/contact';
import { getAllPosts } from '$lib/utils/blog';
import type { RequestHandler } from './$types';

export const prerender = true;

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: RequestHandler = () => {
	const items = getAllPosts()
		.map(
			(p) => `<item><title>${escape(p.title)}</title><link>${SITE_URL}/notes/${p.slug}</link><guid>${SITE_URL}/notes/${p.slug}</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><description>${escape(p.description)}</description></item>`
		)
		.join('\n');
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Shaharyar Shakir · Field notes</title><link>${SITE_URL}</link><description>Field notes</description>\n${items}\n</channel></rss>`,
		{ headers: { 'Content-Type': 'application/xml' } }
	);
};
