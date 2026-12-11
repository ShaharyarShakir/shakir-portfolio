<script lang="ts">
	/** `draw` has the sketch draw itself, then data run along it. `tall` runs it top to bottom, for phones. */
	let { nodes, edges, draw = false, tall = false }: { nodes: string[]; edges: [string, string][]; draw?: boolean; tall?: boolean } = $props();

	type Box = { x: number; y: number; w: number; step: number };

	// Place each node one step past what feeds it: to the right, or below when tall.
	const layout = $derived.by(() => {
		const depth: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]));
		for (let pass = 0; pass < nodes.length; pass++)
			for (const [from, to] of edges) depth[to] = Math.min(Math.max(depth[to], depth[from] + 1), nodes.length - 1);
		const steps = Math.max(...Object.values(depth)) + 1;
		const ranks: Record<number, string[]> = {};
		for (const n of nodes) (ranks[depth[n]] ??= []).push(n);
		const across = Math.max(...Object.values(ranks).map((r) => r.length)) * 56;
		/** x is the left edge, y the middle. */
		const box: Record<string, Box> = {};
		for (const [rank, list] of Object.entries(ranks))
			list.forEach((n, i) => {
				const step = Number(rank);
				const w = tall ? Math.min(160, (304 - (list.length - 1) * 8) / list.length) : 130;
				box[n] = tall
					? { x: ((i + 0.5) * 304) / list.length - w / 2, y: step * 62 + 18, w, step }
					: { x: step * 150, y: ((i + 0.5) * across) / list.length, w, step };
			});
		return tall ? { box, width: 304, height: steps * 62 - 26 } : { box, width: steps * 150 - 20, height: across };
	});

	const link = (from: Box, to: Box) =>
		tall
			? { x1: from.x + from.w / 2, y1: from.y + 18, x2: to.x + to.w / 2, y2: to.y - 18 }
			: { x1: from.x + from.w, y1: from.y, x2: to.x, y2: to.y };
</script>

<svg class:draw class:tall viewBox="-2 {tall ? -2 : 0} {layout.width + 4} {layout.height + (tall ? 4 : 0)}" role="img" aria-label="Draft architecture: {edges.map(([a, b]) => `${a} to ${b}`).join(', ')}">
	{#each edges as [from, to]}
		{@const end = link(layout.box[from], layout.box[to])}
		{@const line = `M${end.x1} ${end.y1} L${end.x2} ${end.y2}`}
		<path d={line} pathLength="1" style:--step={layout.box[from].step} />
		<circle cx={end.x2} cy={end.y2} r="3" />
		{#if draw}
			<circle class="flow" r="3"><animateMotion path={line} dur="1.8s" repeatCount="indefinite" /></circle>
		{/if}
	{/each}
	{#each nodes as node}
		{@const at = layout.box[node]}
		<rect x={at.x} y={at.y - 18} width={at.w} height="36" rx="3" pathLength="1" style:--step={at.step} />
		<text x={at.x + at.w / 2} y={at.y + 4} style:--step={at.step}>{node}</text>
	{/each}
</svg>

<style>
	svg {
		width: 100%;
		max-height: 220px;
	}
	path {
		stroke: var(--graphite);
		fill: none;
	}
	circle {
		fill: var(--accent);
	}
	rect {
		fill: var(--paper);
		stroke: var(--ink);
	}
	text {
		fill: var(--ink);
		font-family: var(--mono);
		font-size: 11px;
		text-anchor: middle;
	}
	.tall {
		max-width: 340px;
		max-height: none;
		margin: 0 auto;
	}
	.tall text {
		font-size: 12px;
	}
	.flow {
		display: none;
	}
	@media (prefers-reduced-motion: no-preference) {
		.draw rect,
		.draw path {
			stroke-dasharray: 1;
			animation: stroke 0.6s calc(var(--step) * 0.3s) ease both;
		}
		.draw path {
			animation-delay: calc(var(--step) * 0.3s + 0.2s);
		}
		.draw text {
			animation: appear 0.4s calc(var(--step) * 0.3s + 0.3s) both;
		}
		.draw .flow {
			display: inline;
			animation: appear 0.4s 1.8s both;
		}
	}
	@keyframes stroke {
		from {
			stroke-dashoffset: 1;
			fill-opacity: 0;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes appear {
		from {
			opacity: 0;
		}
	}
</style>
