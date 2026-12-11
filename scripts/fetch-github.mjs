// Refreshes the saved snapshot in src/lib/data/github.json: `bun run github-data`.
// The page shows it until /api/github answers. Without GITHUB_TOKEN the old calendar is kept.
import { readFile, writeFile } from 'node:fs/promises';
import { contact } from '../src/lib/data/contact.ts';
import { fetchGitHub } from '../src/lib/services/github.ts';

const file = new URL('../src/lib/data/github.json', import.meta.url);
const data = await fetchGitHub(contact.githubUser, process.env.GITHUB_TOKEN);
data.contributions ??= JSON.parse(await readFile(file, 'utf8')).contributions;
await writeFile(file, JSON.stringify(data, null, '\t') + '\n');
console.log(`github.json: ${data.repos} repos, ${data.stars} stars, ${data.followers} followers`);
