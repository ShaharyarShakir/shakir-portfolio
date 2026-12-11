import snapshot from '$lib/data/github.json';
import type { GitHubData } from '$lib/services/github';

const EVERY = 10 * 60_000;

/** The saved snapshot at first, then whatever /api/github last said. */
export const github = $state<{ data: GitHubData }>({ data: snapshot });

async function refresh() {
	try {
		const response = await fetch('/api/github');
		if (!response.ok) return;
		const next = (await response.json()) as GitHubData;
		if (Date.parse(next.fetchedAt) > Date.parse(github.data.fetchedAt)) github.data = next;
	} catch {
		// Offline or blocked: what is on the page stays.
	}
}

/** Refreshes now, every few minutes and on returning to the tab. Returns the way to stop. */
export function watchGitHub() {
	const look = () => void (document.visibilityState === 'visible' && refresh());
	look();
	const timer = setInterval(look, EVERY);
	document.addEventListener('visibilitychange', look);
	return () => {
		clearInterval(timer);
		document.removeEventListener('visibilitychange', look);
	};
}
