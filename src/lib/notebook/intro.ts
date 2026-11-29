/** How long the loading screen covers the page, in ms. Matches Loader.svelte and --intro. */
const INTRO_MS = 1500;

/** Time left before the page is uncovered. app.html marks returning visitors. */
export function introLeft() {
	if (document.documentElement.classList.contains('returning')) return 0;
	return Math.max(0, INTRO_MS - performance.now());
}
