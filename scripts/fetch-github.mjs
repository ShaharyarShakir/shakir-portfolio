// Writes src/lib/data/github.json from the public GitHub API: `bun run github-data`.
// The browser never calls GitHub. GITHUB_TOKEN raises the rate limit and is needed for the contribution calendar;
// without it the old calendar in github.json is kept.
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

// The day-by-day calendar is only in the GraphQL API, which needs a token.
async function calendar() {
	if (!process.env.GITHUB_TOKEN) return undefined;
	const query = `query($user:String!){user(login:$user){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
	const response = await fetch('https://api.github.com/graphql', {
		method: 'POST',
		headers,
		body: JSON.stringify({ query, variables: { user } }),
	});
	if (!response.ok) throw new Error(`GitHub ${response.status} for the contribution calendar`);
	const { data, errors } = await response.json();
	if (errors || !data?.user) throw new Error(`GitHub contribution calendar: ${JSON.stringify(errors)}`);
	const { weeks, totalContributions } = data.user.contributionsCollection.contributionCalendar;
	const days = weeks.flatMap((week) => week.contributionDays);
	let longest = 0;
	let run = 0;
	for (const day of days) longest = Math.max(longest, (run = day.contributionCount ? run + 1 : 0));
	// A streak is still alive if today has no commits yet but yesterday had some.
	let current = 0;
	for (let i = days.length - 1; i >= 0; i--) {
		if (days[i].contributionCount) current++;
		else if (i !== days.length - 1) break;
	}
	return {
		total: totalContributions,
		longestStreak: longest,
		currentStreak: current,
		// Weeks run Sunday to Saturday, oldest first; the last week may be partial.
		weeks: weeks.map((week) => week.contributionDays.map((day) => day.contributionCount)),
		start: weeks[0].contributionDays[0].date,
	};
}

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
	contributions: await calendar(),
};
if (!data.contributions) {
	const old = JSON.parse(await readFile(new URL('../src/lib/data/github.json', import.meta.url), 'utf8'));
	data.contributions = old.contributions;
}
await writeFile(new URL('../src/lib/data/github.json', import.meta.url), JSON.stringify(data, null, '\t') + '\n');
console.log(`github.json: ${data.repos} repos, ${data.stars} stars, ${data.followers} followers`);
