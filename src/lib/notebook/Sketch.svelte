<script lang="ts">
	let { nodes, edges }: { nodes: string[]; edges: [string, string][] } = $props();

	// Place each node one column to the right of what feeds it.
	const layout = $derived.by(() => {
		const depth: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]));
		for (let pass = 0; pass < nodes.length; pass++)
			for (const [from, to] of edges) depth[to] = Math.min(Math.max(depth[to], depth[from] + 1), nodes.length - 1);
		const columns = Math.max(...Object.values(depth)) + 1;
		const rows: Record<number, string[]> = {};
		for (const n of nodes) (rows[depth[n]] ??= []).push(n);
		const height = Math.max(...Object.values(rows).map((r) => r.length)) * 56;
		const pos: Record<string, { x: number; y: number }> = {};
		for (const [column, list] of Object.entries(rows))
			list.forEach((n, i) => (pos[n] = { x: Number(column) * 150, y: ((i + 0.5) * height) / list.length }));
		return { pos, width: columns * 150 - 20, height };
	});
</script>

<svg viewBox="-2 0 {layout.width + 4} {layout.height}" role="img" aria-label="Draft architecture: {edges.map(([a, b]) => `${a} to ${b}`).join(', ')}">
	{#each edges as [from, to]}
		<path d="M{layout.pos[from].x + 130} {layout.pos[from].y} L{layout.pos[to].x} {layout.pos[to].y}" />
		<circle cx={layout.pos[to].x} cy={layout.pos[to].y} r="3" />
	{/each}
	{#each nodes as node}
		<rect x={layout.pos[node].x} y={layout.pos[node].y - 18} width="130" height="36" rx="3" />
		<text x={layout.pos[node].x + 65} y={layout.pos[node].y + 4}>{node}</text>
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
</style>
