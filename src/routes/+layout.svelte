<script lang="ts">
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { onMount } from 'svelte';
	import Footer from '$lib/notebook/Footer.svelte';
	import Loader from '$lib/notebook/Loader.svelte';
	import Header from '$lib/notebook/Header.svelte';
	import Palette from '$lib/notebook/Palette.svelte';
	import { smoothScroll } from '$lib/notebook/scroll';
	import Tldr from '$lib/notebook/Tldr.svelte';
	import { site } from '$lib/notebook/site.svelte';
	import { theme } from '$lib/notebook/theme.svelte';
	import '../app.css';

	let { children } = $props();

	let scroll: ReturnType<typeof smoothScroll> | undefined;

	onMount(() => {
		if (new URLSearchParams(location.search).get('mode') === 'tldr') site.tldr = true;
		scroll = smoothScroll();
		const stopTheme = theme.init();
		return () => {
			scroll?.destroy();
			stopTheme?.();
		};
	});

	// Covers jumps that are not clicks on links, such as the scratchpad's `goto`.
	beforeNavigate(() => scroll?.halt());

	// A reload of the home page starts at the cover, so its animations are seen again.
	afterNavigate(({ type, to }) => {
		const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
		if (type === 'enter' && to?.url.pathname === '/' && entry?.type === 'reload')
			requestAnimationFrame(() => scrollTo({ top: 0, behavior: 'instant' }));
	});

	function onkeydown(e: KeyboardEvent) {
		if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
			e.preventDefault();
			site.palette = !site.palette;
			return;
		}
		const typing = (e.target as HTMLElement).closest('input, textarea, dialog');
		if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 't') site.setTldr(!site.tldr);
	}
</script>

<svelte:window {onkeydown} />

<Loader />
<Header />
{#if site.tldr}<main class="wrap"><Tldr /></main>{/if}
<!-- Hidden, not removed, so scroll position and form drafts survive recruiter mode. -->
<div class:hidden={site.tldr}>
	<main>{@render children()}</main>
	<Footer />
</div>
<Palette />
