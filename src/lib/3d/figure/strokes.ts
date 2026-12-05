import type { Point, Segment } from './types';

/** Flat xyz pairs for LineSegmentsGeometry. `wobble` > 0 gives a pencil stroke. */
export function strokes(segments: Segment[], wobble: number): number[] {
	// Seeded so the hand-drawn wobble is the same on every visit.
	let seed = 7 + Math.round(wobble * 10);
	const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

	const out: number[] = [];
	for (const [a, b] of segments) {
		const length = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
		const steps = Math.max(1, Math.ceil(length / 16));
		const at = (i: number): Point => {
			const t = i / steps;
			return [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t + random() * wobble) as Point;
		};
		let previous = at(0);
		for (let i = 1; i <= steps; i++) {
			const next = at(i);
			out.push(...previous, ...next);
			previous = next;
		}
	}
	return out;
}
