<script lang="ts">
	import { stack } from '$lib/data/stack';
	import Heading from './Heading.svelte';

	let selected = $state(1);
	const layer = $derived(stack[selected]);
</script>

<section id="stack" class="wrap section">
	<Heading id="stack" note="fig. 2 — seven layers, one engineer" />
	<div class="layout">
		<ol class="tower">
			{#each stack.map((l, i) => ({ ...l, i })).reverse() as l}
				<li>
					<button class:on={selected === l.i} aria-pressed={selected === l.i} onclick={() => (selected = l.i)}>
						<span class="hand">0{l.i + 1}</span>
						<span class="slab">{l.label}</span>
						<span class="mono">[{l.tools.length ? 'x' : ' '}]</span>
					</button>
				</li>
			{/each}
		</ol>
		<div class="card" aria-live="polite">
			<span class="mono">layer 0{selected + 1} of 07</span>
			<h3>{layer.label}</h3>
			<p class="mt-3">
				{#each layer.tools as tool}<span class="tag">{tool}</span>{:else}<span class="pending">projects and tools to be added</span>{/each}
			</p>
		</div>
	</div>
</section>

<style>
	.layout {
		display: grid;
		grid-template-columns: 1.2fr 1fr;
		gap: 40px;
		margin-top: 32px;
		align-items: center;
	}
	button {
		display: grid;
		grid-template-columns: 40px 1fr 32px;
		align-items: center;
		gap: 12px;
		width: 100%;
		cursor: pointer;
		text-align: left;
	}
	.slab {
		display: block;
		border: 1px solid var(--ink);
		border-bottom-width: 4px;
		background: var(--card);
		padding: 10px 16px;
		margin-bottom: 6px;
		font-family: var(--mono);
		transition: transform 0.2s;
	}
	button.on .slab {
		border-color: var(--accent);
		color: var(--accent);
		transform: translateX(14px);
	}
	@media (max-width: 760px) {
		.layout {
			grid-template-columns: 1fr;
		}
	}
</style>
