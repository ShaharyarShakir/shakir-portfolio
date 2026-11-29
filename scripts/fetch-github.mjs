// Writes src/lib/data/github.json from the public GitHub API: `bun run github-data`.
// The browser never calls GitHub. GITHUB_TOKEN is optional and only raises the rate limit.
import { readFile, writeFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/lib/data/contact.ts', import.meta.url), 'utf8');
const user = source.match(/githubUser = '([^']+)'/)[1];
const headers = { accept: 'application/vnd.github+json', 'user-agent': 'notebook-build' };
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function get(path) {
	const response = await fetch(`https://api.github.com${path}`, { headers });
	if (!response.ok) throw new Error(`GitHub ${response.status} for ${path}`);
	return response.json();
}

const profile = await get(`/users/${user}`);
const repos = [];
for (let page = 1; ; page++) {
	const batch = await get(`/users/${user}/repos?type=owner&sort=pushed&per_page=100&page=${page}`);
	repos.push(...batch);
	if (batch.length < 100) break;
}

// Forks are other people's code, so they count for neither stars, languages nor the log.
const own = repos.filter((repo) => !repo.fork && !repo.private);
const counts = {};
for (const { language } of own) if (language) counts[language] = (counts[language] ?? 0) + 1;
const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);
const top = ranked.slice(0, 4);
const rest = ranked.slice(4).reduce((sum, [, n]) => sum + n, 0);
if (rest) top.push(['Other', rest]);

const data = {
	fetchedAt: new Date().toISOString(),
	repos: profile.public_repos,
	stars: own.reduce((sum, repo) => sum + repo.stargazers_count, 0),
	followers: profile.followers,
	languages: top.map(([name, n]) => ({ name, percent: Math.round((n / total) * 100) })),
	recent: own.slice(0, 4).map((repo) => ({
		name: repo.name,
		url: repo.html_url,
		description: repo.description,
		language: repo.language,
		stars: repo.stargazers_count,
		pushedAt: repo.pushed_at,
	})),
};
await writeFile(new URL('../src/lib/data/github.json', import.meta.url), JSON.stringify(data, null, '\t') + '\n');
console.log(`github.json: ${data.repos} repos, ${data.stars} stars, ${data.followers} followers`);
