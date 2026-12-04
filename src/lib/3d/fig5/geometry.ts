/** Fig. 5: a model is versioned, packed into a container, then trained, evaluated and deployed. */
import { at, edges, label, polyline, solid, type Block } from '../figure/shapes';
import type { FigureDef, Point, Segment } from '../figure/types';

const STAGES = ['version', 'package', 'train', 'evaluate', 'deploy'];
const STEP = 86;
const spot = (i: number) => (i - (STAGES.length - 1) / 2) * STEP;

const PAD = { width: 68, height: 22, depth: 56 };
const pads: Block[] = STAGES.map((_, i) => ({ u: spot(i), y: 0, w: 0, ...PAD }));
const front = PAD.depth / 2;

/** Three versions of the model, stacked at the first stage. */
const versions: Block[] = [0, 1, 2].map((i) => ({ u: spot(0), y: PAD.height + 6 + i * 17, w: -8, width: 46, height: 12, depth: 30 }));

/** A frame over the training and evaluation stages. */
const gantries: Block[] = [2, 3].flatMap((i) => [
	...[-1, 1].map((side): Block => ({ u: spot(i) + side * 31, y: PAD.height, w: -20, width: 5, height: 80, depth: 5 })),
	{ u: spot(i), y: PAD.height + 80, w: -20, width: 67, height: 9, depth: 9 },
]);

/** The deployed service: a small stack of servers. */
const servers: Block[] = [0, 1, 2].map((i) => ({ u: spot(4), y: PAD.height + i * 19, w: -24, width: 50, height: 15, depth: 12 }));

const CORE = 22;
const CRATE: Block = { u: 0, y: -18, w: 0, width: 38, height: 36, depth: 38 };
const HOVER = PAD.height + 36;
const stops: Point[] = STAGES.map((_, i) => at(spot(i), HOVER, 18));

/** The container's frame, drawn around the model; ribs on its front make it read as a crate. */
const crate: Segment[] = [
	...edges(CRATE),
	...[-9.5, 0, 9.5].map((u): Segment => [at(u, -18, 19.5), at(u, 18, 19.5)]),
];

/** The belt the stages stand on. */
const belt = [at(spot(0), 0, front + 14), at(spot(4), 0, front + 14)];

export const pipeline: FigureDef = {
	/** In drawing order: the stages, what stands on them, then the belt. */
	segments: [
		...pads.flatMap(edges),
		...versions.flatMap(edges),
		...gantries.flatMap(edges),
		...servers.flatMap(edges),
		...polyline(belt),
	],
	solids: [
		...pads.map((pad, i) => solid(pad, `the ${STAGES[i]} stage`)),
		...versions.map((v, i) => solid(v, `model v${i + 1}`)),
		...gantries.map((g) => solid(g, 'the test rig', 'die')),
		...servers.map((s) => solid(s, 'the live service', 'die')),
	],
	labels: [
		...STAGES.map((name, i) => label(name, spot(i), PAD.height / 2, front, PAD.width - 4, 19)),
		...versions.map((v, i) => label(`v${i + 1}`, v.u, v.y + v.height / 2, v.w + v.depth / 2, 28, 11)),
	],
	carrier: {
		stops,
		core: CORE,
		crate,
		// Bare while it is versioned; packed from the second stage on.
		packedFrom: 1,
		part: 'the model',
		lamps: STAGES.map((_, i) => at(spot(i) + PAD.width / 2 - 6, PAD.height - 3, front + 1)),
	},
	hotspots: [],
	packets: Array.from({ length: 6 }, (_, i) => ({ path: belt, colour: i % 2 ? 'blue' : 'accent' })),
	shape: 'cube',
	lights: [],
	frame: { width: 470, height: 260 },
	centre: 52,
};
