<script lang="ts">
	import { buildLog } from '$lib/data/buildlog';
	import Heading from './Heading.svelte';
</script>

<section id="logbook" class="wrap section">
	<Heading id="logbook" note="where I've been, newest first" />
	<ol>
		{#each buildLog as item}
			<li>
				<span class="mono">{item.date}</span>
				<span class="stamp">{item.stamp}</span>
				<h3>{item.title}</h3>
				<p class="muted">{item.body}</p>
				<p class="mt-2">{#each item.tags as tag}<span class="tag">{tag}</span>{/each}</p>
			</li>
		{/each}
	</ol>
</section>

<style>
	ol {
		margin-top: 32px;
		max-width: 760px;
	}
	li {
		position: relative;
		border-left: 1.5px solid var(--ink);
		padding: 0 0 36px 28px;
	}
	li::before {
		content: '';
		position: absolute;
		left: -8px;
		top: 3px;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		border: 1.5px solid var(--ink);
		background: var(--paper);
	}
	li:first-child::before {
		background: var(--accent);
		border-color: var(--accent);
	}
	.stamp {
		margin-left: 14px;
	}
</style>
