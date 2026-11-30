/** Fig. 2: a server rack on the left, a database on the right, and the wires between them. */
import type { FigureDef, Point, Segment, Solid } from '../figure/types';

// The camera looks from +x +z, so screen-left is -x +z and screen-right is +x -z.
const RACK = { x: -70, z: 70, halfX: 42, halfZ: 34, height: 150 };
const DB = { x: 70, z: -70, radius: 40, disk: 28, gap: 6 };
const UNITS = [0, 1, 2, 3, 4].map((i) => 12 + i * 27);
const UNIT = { half: 35, height: 21, depth: 4 };

const front = RACK.z + RACK.halfZ;
const face = front + UNIT.depth;

function box(x: number, y: number, z: number, hx: number, h: number, hz: number): Segment[] {
	const corners = [[x - hx, z - hz], [x + hx, z - hz], [x + hx, z + hz], [x - hx, z + hz]];
	return corners.flatMap(([cx, cz], i) => {
		const [nx, nz] = corners[(i + 1) % 4];
		return [
			[[cx, y + h, cz], [nx, y + h, nz]],
			[[cx, y, cz], [nx, y, nz]],
			[[cx, y, cz], [cx, y + h, cz]],
		] as Segment[];
	});
}

function ring(y: number): Segment[] {
	const at = (i: number): Point => {
		const a = (i / 28) * Math.PI * 2;
		return [DB.x + Math.cos(a) * DB.radius, y, DB.z + Math.sin(a) * DB.radius];
	};
	return Array.from({ length: 28 }, (_, i) => [at(i), at(i + 1)] as Segment);
}

/** Vent slits on each server's front plate. */
const slits: Segment[] = UNITS.flatMap((y) =>
	[0, 1, 2, 3, 4].map((i) => {
		const x = RACK.x - 24 + i * 8;
		return [[x, y + 5, face + 0.4], [x, y + UNIT.height - 5, face + 0.4]] as Segment;
	}),
);

const disks = [0, 1, 2].map((i) => i * (DB.disk + DB.gap));
// The two edges of a cylinder as the camera sees them.
const side = DB.radius * Math.SQRT1_2;
const database: Segment[] = disks.flatMap((y) => [
	...ring(y + DB.disk),
	...ring(y),
	[[DB.x - side, y, DB.z + side], [DB.x - side, y + DB.disk, DB.z + side]] as Segment,
	[[DB.x + side, y, DB.z - side], [DB.x + side, y + DB.disk, DB.z - side]] as Segment,
]);

/** Browser requests arrive from the front; replies go back beside them. */
const requests: Point[] = [[RACK.x - 14, 0, 180], [RACK.x - 14, 0, face]];
const replies: Point[] = [[RACK.x + 14, 0, face], [RACK.x + 14, 0, 180]];
/** Queries leave the rack's side and turn into the database; rows come back outside them. */
const rackSide = RACK.x + RACK.halfX;
const dbEdge = DB.z + DB.radius - 4;
const queries: Point[] = [[rackSide, 0, RACK.z - 8], [DB.x - 8, 0, RACK.z - 8], [DB.x - 8, 0, dbEdge]];
const rows: Point[] = [[DB.x + 8, 0, dbEdge], [DB.x + 8, 0, RACK.z + 8], [rackSide, 0, RACK.z + 8]];

const wires: Segment[] = [requests, replies, queries, rows].flatMap((path) =>
	path.slice(1).map((p, i) => [path[i], p] as Segment),
);

const routes = [
	{ path: requests, colour: 'accent' },
	{ path: queries, colour: 'accent' },
	{ path: replies, colour: 'blue' },
	{ path: rows, colour: 'blue' },
] as const;

const solids: Solid[] = [
	{ position: [RACK.x, RACK.height / 2, RACK.z], box: [RACK.halfX * 2, RACK.height, RACK.halfZ * 2], material: 'die', part: 'the rack' },
	...UNITS.map(
		(y): Solid => ({
			position: [RACK.x, y + UNIT.height / 2, front + UNIT.depth / 2],
			box: [UNIT.half * 2, UNIT.height, UNIT.depth],
			material: 'body',
			part: 'a server',
		}),
	),
	...disks.map(
		(y): Solid => ({
			position: [DB.x, y + DB.disk / 2, DB.z],
			cylinder: [DB.radius, DB.disk],
			material: 'body',
			part: 'the database',
		}),
	),
];

export const rack: FigureDef = {
	/** In drawing order: rack, servers, database, then the wires. */
	segments: [
		...box(RACK.x, 0, RACK.z, RACK.halfX, RACK.height, RACK.halfZ),
		...UNITS.flatMap((y) => box(RACK.x, y, front + UNIT.depth / 2, UNIT.half, UNIT.height, UNIT.depth / 2)),
		...slits,
		...database,
		...wires,
	],
	solids,
	hotspots: [
		{ position: [RACK.x, 0, (180 + face) / 2], box: [52, 4, 180 - face], part: 'requests and replies' },
		{ position: [(rackSide + DB.x) / 2, 0, RACK.z], box: [DB.x - rackSide, 4, 30], part: 'queries and rows' },
	],
	// 14 over 4 wires, so no two packets ever ride on top of each other.
	packets: Array.from({ length: 14 }, (_, i) => routes[i % routes.length]),
	shape: 'cube',
	lights: UNITS.map((y) => [RACK.x + 24, y + UNIT.height / 2, face + 1]),
	frame: { width: 400, height: 280 },
	centre: 52,
};
