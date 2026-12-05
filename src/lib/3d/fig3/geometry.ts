/** Fig. 3: two browser windows and two phones, showing screenshots of the projects. */
import type { FigureDef, Point, Screen, Segment, Solid } from '../figure/types';

// Everything faces the camera. `u` runs to screen-right, `w` towards the viewer.
const YAW = Math.PI / 4;
const k = Math.SQRT1_2;
const at = (u: number, y: number, w: number): Point => [(u + w) * k, y, (w - u) * k];

type Slab = { u: number; y: number; w: number; width: number; height: number; depth: number };

/** An outline on the plane `w`. */
function rect(u: number, y: number, w: number, width: number, height: number): Segment[] {
	const corners = [
		at(u - width / 2, y, w),
		at(u + width / 2, y, w),
		at(u + width / 2, y + height, w),
		at(u - width / 2, y + height, w),
	];
	return corners.map((c, i) => [c, corners[(i + 1) % 4]]);
}

function box({ u, y, w, width, height, depth }: Slab): Segment[] {
	const front = w + depth / 2;
	const back = w - depth / 2;
	const edges = [-1, 1].flatMap((x) =>
		[0, height].map((h): Segment => [at(u + (x * width) / 2, y + h, back), at(u + (x * width) / 2, y + h, front)]),
	);
	return [...rect(u, y, front, width, height), ...rect(u, y, back, width, height), ...edges];
}

const front = (slab: Slab) => slab.w + slab.depth / 2;
const solid = (slab: Slab, material: Solid['material'], part?: string): Solid => ({
	position: at(slab.u, slab.y + slab.height / 2, slab.w),
	box: [slab.width, slab.height, slab.depth],
	yaw: YAW,
	material,
	flatFront: true,
	part,
});

const BAR = 15;
const MARGIN = 4;

function browser(u: number, y: number, w: number, width: number, slides: Screen['slides']) {
	// The screenshots are cropped to 2:1.
	const screen = { width: width - MARGIN * 2, height: (width - MARGIN * 2) / 2 };
	const slab = { u, y, w, width, height: screen.height + BAR + MARGIN, depth: 6 };
	const face = front(slab) + 0.8;
	const left = u - width / 2;
	const bar = y + slab.height - BAR;
	return {
		slab,
		solids: [solid(slab, 'body', 'a browser window')],
		segments: [
			...box(slab),
			// Title bar: three buttons and the address field.
			[at(left, bar, face), at(left + width, bar, face)] as Segment,
			...[0, 1, 2].flatMap((i) => rect(left + 9 + i * 9, bar + 5, face, 5, 5)),
			...rect(u + 14, bar + 3.5, face, width - 80, 8),
			...rect(u, y + MARGIN, face, screen.width, screen.height),
		],
		screen: {
			position: at(u, y + MARGIN + screen.height / 2, front(slab) + 0.4),
			size: [screen.width, screen.height],
			yaw: YAW,
			slides,
		} satisfies Screen,
	};
}

function phone(u: number, y: number, w: number, slides: Screen['slides'], empty?: string) {
	const screen = { width: 54, height: 117 };
	const slab = { u, y, w, width: screen.width + 8, height: screen.height + 12, depth: 7 };
	const face = front(slab) + 0.8;
	const base = y + 6;
	return {
		slab,
		// The placeholder is paper, so its pencilled cross stays visible.
		solids: [solid(slab, empty ? 'body' : 'die', empty ?? 'a phone')],
		segments: [
			...box(slab),
			...rect(u, base, face, screen.width, screen.height),
			...rect(u, base + screen.height - 8, face, 18, 4),
			// With no screenshot yet, the screen stays a pencilled placeholder.
			...(slides.length
				? []
				: ([
						[at(u - screen.width / 2, base, face), at(u + screen.width / 2, base + screen.height, face)],
						[at(u + screen.width / 2, base, face), at(u - screen.width / 2, base + screen.height, face)],
					] as Segment[])),
		],
		screen: {
			position: at(u, base + screen.height / 2, front(slab) + 0.4),
			size: [screen.width, screen.height],
			yaw: YAW,
			slides,
		} satisfies Screen,
	};
}

const shot = (file: string, name: string) => ({ src: `/images/figures/${file}.webp`, name });

const back = browser(-48, 104, -45, 196, [shot('barbhq', 'BarbHQ SaaS'), shot('brainrot-studio', 'Brainrot Studio')]);
const near = browser(14, 0, 15, 178, [shot('gym-planner', 'AI Gym Planner'), shot('gossip', 'Gossip')]);
const travel = phone(143, 14, 36, [shot('wanderwise', 'WanderWise AI')]);
const blank = phone(-130, 0, 36, [], 'BarbHQ mobile app — screenshot to be added');

const all = [back, near, travel, blank];

/** Sync wires between the windows and the phones. */
const routes: { path: Point[]; colour: 'accent' | 'blue' }[] = [
	{ path: [at(50, 160, -45), at(143, 160, -45), at(143, 160, 36), at(143, 143, 36)], colour: 'accent' },
	{ path: [at(-146, 160, -45), at(-162, 160, -45), at(-162, 160, 36), at(-162, 60, 36), at(-161, 60, 36)], colour: 'blue' },
	{ path: [at(-130, 0, 36), at(-130, -18, 36), at(-40, -18, 15), at(-40, 0, 15)], colour: 'accent' },
	{ path: [at(60, 0, 15), at(60, -18, 15), at(143, -18, 36), at(143, 14, 36)], colour: 'blue' },
];

export const screens: FigureDef = {
	/** In drawing order: back window, front window, phones, then the wires. */
	segments: [
		...all.flatMap((item) => item.segments),
		...routes.flatMap(({ path }) => path.slice(1).map((p, i) => [path[i], p] as Segment)),
	],
	solids: all.flatMap((item) => item.solids),
	screens: all.filter((item) => item.screen.slides.length).map((item) => item.screen),
	hotspots: [],
	packets: Array.from({ length: 12 }, (_, i) => routes[i % routes.length]),
	shape: 'cube',
	lights: [back, near].map(({ slab }) => at(slab.u + slab.width / 2 - 10, slab.y + slab.height - BAR / 2, front(slab) + 1)),
	frame: { width: 400, height: 300 },
	centre: 106,
};
