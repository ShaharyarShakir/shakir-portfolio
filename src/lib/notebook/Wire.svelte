<script lang="ts">
	import type { FigureDef, Point } from '$lib/3d/figure/types';

	/** A figure's ink lines drawn flat, from the same angle as the 3D camera. */
	let { def }: { def: FigureDef } = $props();

	const project = ([x, y, z]: Point) => [(x - z) * 0.707, (x + z) * 0.375 - y * 0.85];
	const view = $derived.by(() => {
		const lines = [...def.segments, ...(def.thin ?? [])].map(([a, b]) => [project(a), project(b)]);
		const xs = lines.flatMap(([a, b]) => [a[0], b[0]]);
		const ys = lines.flatMap(([a, b]) => [a[1], b[1]]);
		const [left, top] = [Math.min(...xs) - 4, Math.min(...ys) - 4];
		return {
			box: `${left} ${top} ${Math.max(...xs) + 4 - left} ${Math.max(...ys) + 4 - top}`,
			path: lines.map(([a, b]) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`).join(''),
		};
	});
</script>

<svg viewBox={view.box} width="100%" aria-hidden="true">
	<path d={view.path} fill="none" stroke="var(--graphite)" stroke-width="1" />
</svg>
