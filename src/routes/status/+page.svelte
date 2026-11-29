<script lang="ts">
	import { SITE_URL } from '$lib/data/contact';
	/* global __BUILD_TIME__, __COMMIT__ */
	import SEO from '../../components/SEO.svelte';

	const rows = [
		['build time', __BUILD_TIME__],
		['commit', __COMMIT__],
		['bundle size', null],
		['lighthouse scores', null],
		['last deploy', null],
	];
</script>

<SEO title="Status" description="Build status of this notebook." canonicalUrl="{SITE_URL}/status" />

<section class="wrap section">
	<span class="mono">THE NOTEBOOK · STATUS</span>
	<h2 class="mt-2">Status</h2>
	<dl class="card mt-6">
		{#each rows as [label, value]}
			<dt>{label}</dt>
			<dd>{#if value}{value}{:else}<span class="pending">written by CI later</span>{/if}</dd>
		{/each}
	</dl>
</section>

<style>
	dl {
		display: grid;
		grid-template-columns: 160px 1fr;
		gap: 12px;
		max-width: 640px;
		font-family: var(--mono);
		font-size: 14px;
	}
	dt {
		color: var(--graphite);
	}
</style>
