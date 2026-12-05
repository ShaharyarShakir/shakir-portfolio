/** How long the loading screen covers the page, in ms. Matches Loader.svelte and --intro. */
const INTRO_MS = 1500;

/** Time left before the page is uncovered. */
export function introLeft() {
	return Math.max(0, INTRO_MS - performance.now());
}
