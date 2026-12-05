/** Overlay state shared by the header, scratchpad and command palette. */
class Site {
	tldr = $state(false);
	palette = $state(false);

	setTldr(on: boolean) {
		this.tldr = on;
		const url = new URL(location.href);
		if (on) url.searchParams.set('mode', 'tldr');
		else url.searchParams.delete('mode');
		history.replaceState(history.state, '', url);
		scrollTo({ top: 0, behavior: 'instant' });
	}
}

export const site = new Site();
