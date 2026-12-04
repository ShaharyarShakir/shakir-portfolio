/** Fig. 6: a control plane over three nodes, with pods that fail and are replaced. */
import { at, edges, label, polyline, solid, type Block } from '../figure/shapes';
import type { FigureDef, Point } from '../figure/types';

const PLANE: Block = { u: 0, y: 142, w: -30, width: 150, height: 38, depth: 40 };
const NODES = [-132, 0, 132];
const NODE = { width: 112, height: 22, depth: 78 };
const nodes: Block[] = NODES.map((u) => ({ u, y: 0, w: 10, ...NODE }));
const front = 10 + NODE.depth / 2;

const POD = 24;
/** Four places on each node, two behind and two in front. */
const pods: Point[] = NODES.flatMap((u) =>
	[-18, 24].flatMap((w) => [-26, 26].map((x) => at(u + x, NODE.height + POD / 2 + 2, w))),
);

/** From the control plane across and down to each node. */
const wires = NODES.map((u): Point[] => [
	at(u * 0.4, PLANE.y, PLANE.w),
	at(u * 0.4, 108, PLANE.w),
	at(u, 108, PLANE.w),
	at(u, NODE.height, PLANE.w),
]);

export const cluster: FigureDef = {
	/** In drawing order: the nodes, the control plane, then the wires. */
	segments: [...nodes.flatMap(edges), ...edges(PLANE), ...wires.flatMap(polyline)],
	solids: [
		...nodes.map((node, i) => solid(node, `worker node ${i + 1}`)),
		solid(PLANE, 'the control plane', 'die'),
	],
	labels: [
		label('control plane', 0, PLANE.y + PLANE.height / 2, PLANE.w + PLANE.depth / 2, 120, 22),
		...NODES.map((u, i) => label(`node ${i + 1}`, u, NODE.height / 2, front, 70, 18)),
	],
	pods: { places: pods, size: POD },
	hotspots: [],
	packets: Array.from({ length: 9 }, (_, i) => ({ path: wires[i % wires.length], colour: i % 2 ? 'blue' : 'accent' })),
	shape: 'cube',
	lights: [-1, 0, 1].map((i) => at(PLANE.width / 2 - 8, PLANE.y + 19 + i * 10, PLANE.w + PLANE.depth / 2 + 1)),
	frame: { width: 440, height: 290 },
	centre: 82,
};
