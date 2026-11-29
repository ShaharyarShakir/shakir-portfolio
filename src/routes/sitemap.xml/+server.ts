import { getAllPosts } from '$lib/utils/blog';
import { entries } from '$lib/notebook/content';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
  const posts = getAllPosts();
  const projectPages = entries.map(e => `/projects/${e.slug}`);
  const siteUrl = 'https://shaharyarshakir.dev';

  const staticPages = ['', '/projects', '/notes', '/status'];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${[...staticPages, ...projectPages]
    .map(
      page => `
  <url>
    <loc>${siteUrl}${page}</loc>
    <changefreq>weekly</changefreq>
    <priority>${page === '' ? '1.0' : '0.8'}</priority>
  </url>`
    )
    .join('')}
  ${posts
    .map(
      post => `
  <url>
    <loc>${siteUrl}/notes/${post.slug}</loc>
    <lastmod>${new Date(post.date).toISOString()}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`
    )
    .join('')}
</urlset>`;

  return new Response(sitemap.trim(), {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'max-age=0, s-maxage=3600',
    },
  });
};
