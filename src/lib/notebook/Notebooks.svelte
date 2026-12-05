<script lang="ts">
	import { versions } from '$lib/data/versions';
	import Heading from './Heading.svelte';
</script>

<section id="notebooks" class="wrap section">
	<Heading id="notebooks" note="every version of this site, kept" />
	<div class="grid-cards">
		{#each versions as v}
			<article class="card">
				<span class="mono">NOTEBOOK {v.id} · {v.date.slice(0, 4)}</span>
				<h3>{v.title}</h3>
				<!-- Both captures are this size; stating it stops the page growing when they load. -->
				<img src={v.screenshot} alt="Screenshot of {v.id}" width="1440" height="900" loading="lazy" />
				<ul class="muted">{#each v.changes as change}<li>— {change}</li>{/each}</ul>
				<a class="btn primary mt-4" href={v.url} rel="external">git checkout {v.id} →</a>
			</article>
		{/each}
	</div>
</section>

<style>
	img {
		width: 100%;
		height: auto;
		margin: 12px 0;
		border: 1px solid var(--grid);
	}
	ul {
		font-size: 14px;
	}
</style>
