/** GSAP and Lenis load after the page, so the text is readable without them. */
export async function loadScrollTrigger() {
	const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
	gsap.registerPlugin(ScrollTrigger);
	return { gsap, ScrollTrigger };
}

/**
 * Eases wheel scrolling, except for people who ask for reduced motion. Touch, keys and links stay native.
 * `halt` drops any glide still running, so that a jump elsewhere is not pulled back.
 */
export function smoothScroll() {
	const motion = matchMedia('(prefers-reduced-motion: reduce)');
	let lenis: import('lenis').default | undefined;
	let stopped = false;

	const halt = () => {
		lenis?.stop();
		lenis?.start();
	};
	const onclick = (event: MouseEvent) => {
		if ((event.target as Element).closest('a[href]')) halt();
	};

	async function fit() {
		if (motion.matches) {
			lenis?.destroy();
			lenis = undefined;
			return;
		}
		const [{ default: Lenis }] = await Promise.all([import('lenis'), import('lenis/dist/lenis.css')]);
		if (stopped || motion.matches || lenis) return;
		// Nested scrolling keeps the scratchpad, the palette and the letter scrollable.
		lenis = new Lenis({ autoRaf: true, allowNestedScroll: true });
	}

	fit();
	motion.addEventListener('change', fit);
	addEventListener('click', onclick, true);

	return {
		halt,
		destroy() {
			stopped = true;
			motion.removeEventListener('change', fit);
			removeEventListener('click', onclick, true);
			lenis?.destroy();
		},
	};
}
