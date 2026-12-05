export type ThemePref = 'light' | 'dark' | 'auto';

class Theme {
	pref = $state<ThemePref>('auto');
	dark = $state(false);

	/** Call once in the browser. Returns a cleanup function. */
	init() {
		const stored = localStorage.getItem('theme');
		this.pref = stored === 'light' || stored === 'dark' ? stored : 'auto';
		const media = matchMedia('(prefers-color-scheme: dark)');
		const apply = () => this.apply();
		media.addEventListener('change', apply);
		this.apply();
		return () => media.removeEventListener('change', apply);
	}

	set(pref: ThemePref) {
		this.pref = pref;
		localStorage.setItem('theme', pref);
		this.apply();
	}

	toggle() {
		this.set(this.dark ? 'light' : 'dark');
	}

	private apply() {
		this.dark =
			this.pref === 'dark' ||
			(this.pref === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
		document.documentElement.classList.toggle('dark', this.dark);
	}
}

export const theme = new Theme();
