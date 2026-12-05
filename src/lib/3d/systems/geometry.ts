/** Fig. 1: programs on top, the kernel between, the hardware underneath. */
import { at, edges, label, polyline, solid, type Block } from '../figure/shapes';
import type { FigureDef, Point } from '../figure/types';

const COLUMNS = [-132, 0, 132];
const W = 10;
const KERNEL: Block = { u: 0, y: 104, w: W, width: 384, height: 28, depth: 48 };
const MODULE = { width: 108, height: 20, depth: 32 };
const moduleTop = KERNEL.y + KERNEL.height + MODULE.height;

const row = (y: number, width: number, height: number, depth: number): Block[] =>
	COLUMNS.map((u) => ({ u, y, w: W, width, height, depth }));

const programs = row(218, 92, 34, 34);
const modules = row(KERNEL.y + KERNEL.height, MODULE.width, MODULE.height, MODULE.depth);
const hardware = row(0, 104, 24, 44);

const names = {
	programs: ['shell', 'editor', 'server'],
	modules: ['scheduler', 'paging', 'drivers'],
	hardware: ['cpu', 'memory', 'disk'],
};

/** A pair of wires per gap: calls go down the left one, results come up the right one. */
const links = (top: number, bottom: number) =>
	COLUMNS.flatMap((u) => [
		{ path: [at(u - 14, top, W), at(u - 14, bottom, W)] as Point[], colour: 'accent' as const },
		{ path: [at(u + 14, bottom, W), at(u + 14, top, W)] as Point[], colour: 'blue' as const },
	]);

const routes = [...links(programs[0].y, moduleTop), ...links(KERNEL.y, hardware[0].height)];

const front = (block: Block) => block.w + block.depth / 2;
const printed = (blocks: Block[], words: string[], width: number) =>
	blocks.map((b, i) => label(words[i], b.u, b.y + b.height / 2, front(b), width, 18));

export const kernel: FigureDef = {
	/** In drawing order: hardware, kernel, its parts, the programs, then the wires. */
	segments: [
		...hardware.flatMap(edges),
		...edges(KERNEL),
		...modules.flatMap(edges),
		...programs.flatMap(edges),
		...routes.flatMap((route) => polyline(route.path)),
	],
	solids: [
		...hardware.map((b, i) => solid(b, ['the processor', 'main memory', 'the disk'][i])),
		solid(KERNEL, 'the kernel', 'die'),
		...modules.map((b, i) => solid(b, ['takes turns on the cpu', 'hands out memory', 'talks to devices'][i])),
		...programs.map((b) => solid(b, 'a program')),
	],
	labels: [
		...printed(hardware, names.hardware, 72),
		label('kernel', KERNEL.u, KERNEL.y + KERNEL.height / 2, front(KERNEL), 84, 20),
		...printed(modules, names.modules, 88),
		...printed(programs, names.programs, 70),
	],
	hotspots: [],
	packets: routes.map(({ path, colour }) => ({ path, colour })),
	shape: 'cube',
	lights: [-1, 0, 1].map((i) => at(KERNEL.width / 2 - 14 + i * 7, KERNEL.y + KERNEL.height / 2, front(KERNEL) + 1)),
	frame: { width: 450, height: 350 },
	centre: 122,
};
