/** Fig. 4: the tagline's tokens, a neural network behind them, and attention arcs as it writes. */
import { about } from '$lib/data/about';
import type { FigureDef, Point, Segment, Solid } from '../figure/types';

// Everything faces the camera. `u` runs to screen-right, `w` towards the viewer.
const YAW = Math.PI / 4;
const k = Math.SQRT1_2;
const at = (u: number, y: number, w: number): Point => [(u + w) * k, y, (w - u) * k];

function box(u: number, y: number, w: number, width: number, height: number, depth: number): Segment[] {
	const corners = (h: number) =>
		[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => at(u + (x * width) / 2, y + h, w + (z * depth) / 2));
	const low = corners(0);
	const high = corners(height);
	return low.flatMap((p, i): Segment[] => [[p, low[(i + 1) % 4]], [high[i], high[(i + 1) % 4]], [p, high[i]]]);
}

const slab = (u: number, y: number, w: number, width: number, height: number, depth: number, part: string): Solid => ({
	position: at(u, y + height / 2, w),
	box: [width, height, depth],
	yaw: YAW,
	material: 'body',
	flatFront: true,
	part,
});

/** The first words of the tagline; the first two are the prompt, the rest get written. */
const words = about.tagline.split(' ').slice(0, 8);
words[words.length - 1] = words[words.length - 1].replace(/,$/, '');
const PROMPT = 2;

const TILE = { width: 42, height: 28, depth: 8, step: 47, w: 60 };
const spot = (i: number) => (i - (words.length - 1) / 2) * TILE.step;

/** The network: columns of neurons, each joined to every neuron in the next column. */
const NET = { w: -30, y: 170, gap: 34, radius: 11 };
const LAYERS = [
	{ u: -135, size: 4, name: 'input layer' },
	{ u: -45, size: 6, name: 'hidden layer' },
	{ u: 45, size: 6, name: 'hidden layer' },
	{ u: 135, size: 3, name: 'output layer: the next word' },
];
const neurons = LAYERS.flatMap(({ u, size, name }, layer) =>
	Array.from({ length: size }, (_, i) => ({ u, y: NET.y + (i - (size - 1) / 2) * NET.gap, layer, name })),
);
const column = (layer: number) => neurons.filter((n) => n.layer === layer);

// The camera looks down by this much; outlines are drawn square to it.
const TILT = Math.atan2(0.53, 0.6 * Math.SQRT2);
function outline(u: number, y: number): Segment[] {
	const centre = at(u, y, NET.w);
	const point = (i: number): Point => {
		const angle = (i / 20) * Math.PI * 2;
		const across = Math.cos(angle) * NET.radius;
		const up = Math.sin(angle) * NET.radius;
		const lean = -up * Math.sin(TILT) * k;
		return [centre[0] + across * k + lean, centre[1] + up * Math.cos(TILT), centre[2] - across * k + lean];
	};
	return Array.from({ length: 20 }, (_, i): Segment => [point(i), point(i + 1)]);
}

const connections: Segment[] = LAYERS.slice(1).flatMap((_, i) =>
	column(i).flatMap((from) =>
		column(i + 1).map((to): Segment => [at(from.u + NET.radius, from.y, NET.w), at(to.u - NET.radius, to.y, NET.w)]),
	),
);

/** Words enter under the input layer; the next word comes down from the output layer. */
const lowest = (layer: number) => column(layer)[0];
const feed = (layer: number): Point[] => [
	at(lowest(layer).u, TILE.height, TILE.w),
	at(lowest(layer).u, lowest(layer).y - NET.radius, NET.w),
];
const into = feed(0);
const out = feed(LAYERS.length - 1).reverse();

/** Signals take different ways through the network, one neuron per column. */
const signals = Array.from({ length: 9 }, (_, i) =>
	LAYERS.map((_, layer) => {
		const nodes = column(layer);
		const node = nodes[(i * (layer + 2) + layer) % nodes.length];
		return at(node.u, node.y, NET.w);
	}),
);

/** One arc from the newest token back to each earlier one; farther back arcs higher. */
function arc(from: number, to: number): Segment[] {
	const lift = 12 + (from - to) * 9;
	const point = (i: number) => {
		const t = i / 16;
		return at(spot(from) + (spot(to) - spot(from)) * t, TILE.height + 2 + Math.sin(t * Math.PI) * lift, TILE.w);
	};
	return Array.from({ length: 16 }, (_, i): Segment => [point(i), point(i + 1)]);
}

export const network: FigureDef = {
	/** In drawing order: the tokens, the neurons, then the way in and out. */
	segments: [
		...words.flatMap((_, i) => box(spot(i), 0, TILE.w, TILE.width, TILE.height, TILE.depth)),
		...neurons.flatMap((n) => outline(n.u, n.y)),
		[into[0], into[1]],
		[out[0], out[1]],
	],
	thin: connections,
	solids: [
		...words.map((_, i) => slab(spot(i), 0, TILE.w, TILE.width, TILE.height, TILE.depth, 'a token')),
		...neurons.map((n): Solid => ({ position: at(n.u, n.y, NET.w), sphere: NET.radius, material: 'node', part: n.name })),
	],
	neurons: neurons.map((n) => ({ position: at(n.u, n.y, NET.w), radius: NET.radius, layer: n.layer })),
	sentence: {
		prompt: PROMPT,
		tokens: words.map((text, i) => ({
			text,
			position: at(spot(i), TILE.height / 2, TILE.w + TILE.depth / 2 + 0.5),
			size: [TILE.width - 4, TILE.height - 4],
			yaw: YAW,
			// Arcs are only drawn for tokens the model writes.
			attention: i < PROMPT ? [] : Array.from({ length: i }, (_, j) => arc(i, i - 1 - j)).flat(),
		})),
	},
	hotspots: [],
	packets: [into, ...signals, out, into, out].map((path, i) => ({ path, colour: i % 2 ? 'blue' : 'accent' })),
	shape: 'dot',
	lights: [],
	// Roomy, so the ends of the sentence stay inside while the figure turns.
	frame: { width: 430, height: 375 },
	centre: 109,
};
