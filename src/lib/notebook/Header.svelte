<script lang="ts">
	import { site } from './site.svelte';
	import { theme } from './theme.svelte';

	const links = [
		['/#about', 'about'],
		['/projects', 'projects'],
		['/notes', 'notes'],
		['/#contact', 'contact'],
	];
</script>

<header class="no-print">
	<div class="wrap bar">
		<a href="/" class="mono home" aria-label="Home" onclick={() => site.tldr && site.setTldr(false)}>SS · NOTEBOOK v3</a>
		<nav aria-label="Main">
			{#each links as [href, label]}
				<a class="mono link" {href} onclick={() => site.tldr && site.setTldr(false)}>{label}</a>
			{/each}
			<button class="btn" onclick={() => (site.palette = true)} aria-label="Command palette (Ctrl+K)">⌘K</button>
			<button class="btn" onclick={() => theme.toggle()}>{theme.dark ? 'light' : 'dark'}</button>
			<button class="btn primary" aria-pressed={site.tldr} title="Recruiter mode (T)" onclick={() => site.setTldr(!site.tldr)}>
				{site.tldr ? 'full notebook' : 'TL;DR'}
			</button>
		</nav>
	</div>
</header>

<style>
	header {
		position: sticky;
		top: 0;
		z-index: 20;
		background: var(--paper);
		border-bottom: 1px solid var(--grid);
	}
	.bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		padding-block: 10px;
	}
	.home,
	.link {
		text-decoration: none;
	}
	.link:hover {
		color: var(--accent);
	}
	nav {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	@media (max-width: 760px) {
		.link,
		.home {
			display: none;
		}
		.bar {
			justify-content: flex-end;
		}
	}
</style>
