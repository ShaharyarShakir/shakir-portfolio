<script lang="ts">
	import { socialsData } from '$lib/data/socials';

	const since = 2023; // "wrote my first line of code"
	const years = new Date().getFullYear() - since;
</script>

<footer class="wrap no-print">
	<span class="mono">p. 1 · v3 · uptime since {since} ({years} yrs)</span>
	<span class="links">
		{#each socialsData as social}
			<a class="mono" href={social.href} target="_blank" rel="noopener">{social.label.toLowerCase()}</a>
		{/each}
		<a class="mono" href="/status">status</a>
		<a class="mono" href="/rss.xml" data-sveltekit-reload>rss</a>
	</span>
</footer>

<style>
	footer {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 12px;
		padding-block: 48px 32px;
		margin-top: 40px;
		border-top: 1px solid var(--grid);
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		gap: 16px;
	}
</style>
