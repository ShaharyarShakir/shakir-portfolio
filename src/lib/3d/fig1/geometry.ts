/** Fig. 1 as plain numbers. y is up; the chip sits on the y = 0 plane. */
import type { FigureDef, Point, Segment } from '../figure/types';

export const BASE = { half: 80, height: 24 };
export const DIE = { half: 40, height: 18 };
const PIN_OFFSETS = [-60, -40, -20, 0, 20, 40, 60];
const PIN_END = 104;

function box(half: number, height: number, y0: number): Segment[] {
	const corners = [[-half, -half], [half, -half], [half, half], [-half, half]];
	return corners.flatMap(([x, z], i) => {
		const [nx, nz] = corners[(i + 1) % 4];
		return [
			[[x, y0 + height, z], [nx, y0 + height, nz]],
			[[x, y0, z], [nx, y0, nz]],
			[[x, y0, z], [x, y0 + height, z]],
		] as Segment[];
	});
}

const pins: Segment[] = PIN_OFFSETS.flatMap((k) => [
	[[k, BASE.height / 2, -BASE.half], [k, 0, -PIN_END]],
	[[-BASE.half, BASE.height / 2, k], [-PIN_END, 0, k]],
	[[k, BASE.height / 2, BASE.half], [k, 0, PIN_END]],
	[[BASE.half, BASE.height / 2, k], [PIN_END, 0, k]],
] as Segment[]);

/** Board traces: in from the left (-x), out to the right (-z), each with one 45° bend. */
const runs = [-60, -40, -20, 0, 20, 40, 60].map((k, i) => {
	const spread = k * 0.45;
	const end = 160 + (i % 3) * 14;
	const bend = PIN_END + 14;
	return [
		[end, k + spread],
		[bend + Math.abs(spread), k + spread],
		[bend, k],
		[PIN_END, k],
	] as [number, number][];
});
export const inPaths: Point[][] = runs.map((r) => r.map(([d, o]) => [-d, 0, o]));
export const outPaths: Point[][] = runs.map((r) => r.map(([d, o]) => [o, 0, -d]).reverse() as Point[]);

const traces: Segment[] = [...inPaths, ...outPaths].flatMap((path) =>
	path.slice(1).map((p, i) => [path[i], p] as Segment),
);

const pads: Segment[] = [...inPaths.map((p) => p[0]), ...outPaths.map((p) => p[p.length - 1])].flatMap(
	([x, y, z]) => box(3.5, 0, y).filter((_, i) => i % 3 === 0).map(([a, b]) => [
		[a[0] + x, a[1], a[2] + z],
		[b[0] + x, b[1], b[2] + z],
	] as Segment),
);

const dieTop = BASE.height + DIE.height;
const dieMarks: Segment[] = [-2, -1, 0, 1, 2].map((i) => [
	[-DIE.half + 6, dieTop + 0.3, i * 13],
	[DIE.half - 6, dieTop + 0.3, i * 13],
]);

/** In drawing order: package, die, pins, die marks, then the board. */
const segments: Segment[] = [
	...box(BASE.half, BASE.height, 0),
	...box(DIE.half, DIE.height, BASE.height),
	...pins,
	...dieMarks,
	...traces,
	...pads,
];

const PACKETS = 18;

export const chip: FigureDef = {
	segments,
	solids: [
		{ position: [0, BASE.height / 2, 0], box: [BASE.half * 2, BASE.height, BASE.half * 2], material: 'body', part: 'the package' },
		{ position: [0, BASE.height + DIE.height / 2, 0], box: [DIE.half * 2, DIE.height, DIE.half * 2], material: 'die', part: 'the die' },
	],
	hotspots: [
		{ position: [-132, 0, 0], box: [56, 2, 170], part: 'traces — data in' },
		{ position: [0, 0, -132], box: [170, 2, 56], part: 'traces — data out' },
	],
	// Half the dots arrive on the left, half leave on the right.
	packets: Array.from({ length: PACKETS }, (_, i) => ({
		path: (i % 2 ? outPaths : inPaths)[(i * 3) % inPaths.length],
		colour: 'accent',
	})),
	shape: 'dot',
	lights: [],
	frame: { width: 385, height: 215 },
	centre: 0,
};
