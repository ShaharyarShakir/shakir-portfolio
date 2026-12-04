/** Fig. 7: everything wired into one diagram, laid out as the letters "SS". */
import { stack } from '$lib/data/stack';
import { at, edges, label, polyline, solid, type Block } from '../figure/shapes';
import type { FigureDef, Point } from '../figure/types';

const HALF = 64;
/** Each letter's centre, left and right of the middle. */
const APART = 112;
const RISE = 90;
const BLOCK = { width: 50, height: 24, depth: 20 };

/** An S from its bottom-left end to its top-right one. Even places are corners and the middle. */
const SHAPE: [number, number][] = [
	[-1, 0], [0, 0], [1, 0], [1, 0.5], [1, 1], [0, 1], [-1, 1], [-1, 1.5], [-1, 2], [0, 2], [1, 2],
];
const NAMED = [0, 2, 4, 5, 6, 8, 10];

/** The first S is the seven layers of the stack, the second the things drawn on the way here. */
export const letters = [
	{ u: -APART, names: stack.map((layer) => layer.id) },
	{ u: APART, names: ['chip', 'server', 'database', 'browser', 'model', 'container', 'pods'] },
];

const point = (centre: number, [x, y]: [number, number]): Point => at(centre + x * HALF, y * RISE + BLOCK.height / 2, 0);
const paths = letters.map(({ u }) => SHAPE.map((p) => point(u, p)));

const blocks = letters.flatMap(({ u, names }) =>
	SHAPE.map(([x, y], i) => {
		const name: string | undefined = names[NAMED.indexOf(i)];
		const size = name ? BLOCK : { width: 14, height: 14, depth: 14 };
		const block: Block = { u: u + x * HALF, y: y * RISE + (BLOCK.height - size.height) / 2, w: 0, ...size };
		return { block, name };
	}),
);

/** The two letters are one system, wired underneath so that neither letter closes up. */
const link: Point[] = [
	point(-APART, [0, 0]),
	at(-APART, -26, 0),
	at(APART, -26, 0),
	point(APART, [0, 0]),
];

export const finale: FigureDef = {
	/** In drawing order: the two letters, their blocks, then the links. */
	segments: [...paths.flatMap(polyline), ...blocks.flatMap(({ block }) => edges(block)), ...polyline(link)],
	solids: blocks.map(({ block, name }) => solid(block, name, name ? 'body' : 'die')),
	labels: blocks.flatMap(({ block, name }) =>
		name ? [label(name, block.u, block.y + block.height / 2, block.depth / 2, BLOCK.width - 3, 15)] : [],
	),
	hotspots: [],
	packets: Array.from({ length: 18 }, (_, i) => ({ path: [paths[0], paths[1], link][i % 3], colour: i % 2 ? 'blue' : 'accent' })),
	shape: 'dot',
	lights: [],
	frame: { width: 480, height: 310 },
	centre: 90,
};
