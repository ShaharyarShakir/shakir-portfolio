/** Fig. 4: the tagline's tokens, a transformer behind them, and attention arcs as it writes. */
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

const LAYER = { width: 230, height: 20, depth: 28, w: -45, bottom: 62, step: 36 };
const LAYERS = ['embedding', 'self-attention', 'feed-forward', 'next-token output'];
const layerY = (i: number) => LAYER.bottom + i * LAYER.step;
const layerFront = LAYER.w + LAYER.depth / 2;
const top = layerY(LAYERS.length - 1) + LAYER.height;

/** Words go from the sentence into the stack and climb its face. */
const routes = [-70, 0, 70].map((u): Point[] => [
	at(u, 0, TILE.w - 8),
	at(u, 0, layerFront + 4),
	at(u, top, layerFront + 4),
]);

/** One arc from the newest token back to each earlier one; farther back arcs higher. */
function arc(from: number, to: number): Segment[] {
	const lift = 12 + (from - to) * 9;
	const point = (i: number) => {
		const t = i / 16;
		return at(spot(from) + (spot(to) - spot(from)) * t, TILE.height + 2 + Math.sin(t * Math.PI) * lift, TILE.w);
	};
	return Array.from({ length: 16 }, (_, i): Segment => [point(i), point(i + 1)]);
}

export const transformer: FigureDef = {
	/** In drawing order: the tokens, the layers, then the routes between them. */
	segments: [
		...words.flatMap((_, i) => box(spot(i), 0, TILE.w, TILE.width, TILE.height, TILE.depth)),
		...LAYERS.flatMap((_, i) => box(0, layerY(i), LAYER.w, LAYER.width, LAYER.height, LAYER.depth)),
		...routes.flatMap((path) => path.slice(1).map((p, i): Segment => [path[i], p])),
	],
	solids: [
		...words.map((_, i) => slab(spot(i), 0, TILE.w, TILE.width, TILE.height, TILE.depth, 'a token')),
		...LAYERS.map((name, i) => slab(0, layerY(i), LAYER.w, LAYER.width, LAYER.height, LAYER.depth, name)),
	],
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
	packets: Array.from({ length: 9 }, (_, i) => ({ path: routes[i % routes.length], colour: i % 2 ? 'blue' : 'accent' })),
	shape: 'dot',
	lights: LAYERS.map((_, i) => at(LAYER.width / 2 - 10, layerY(i) + LAYER.height / 2, layerFront + 1)),
	frame: { width: 410, height: 290 },
	centre: 92,
};
