/** A figure as plain data. y is up. No three.js here, so pages can import it before 3D loads. */
export type Point = [number, number, number];
export type Segment = [Point, Point];

export type Solid = {
	position: Point;
	/** A box of [width, height, depth], or an upright cylinder of [radius, height]. */
	box?: Point;
	cylinder?: [number, number];
	material: 'body' | 'die';
	/** Handwritten label shown on hover. */
	part?: string;
};

export type FigureDef = {
	/** Ink lines, in drawing order. */
	segments: Segment[];
	solids: Solid[];
	/** Invisible boxes that make thin lines easy to hover. */
	hotspots: { position: Point; box: Point; part: string }[];
	/** One entry per moving packet: the route it repeats, and its colour token. */
	packets: { path: Point[]; colour: 'accent' | 'blue' }[];
	shape: 'dot' | 'cube';
	/** Small accent lamps that come on once the figure runs. */
	lights: Point[];
	/** World size that must stay inside the canvas. */
	frame: { width: number; height: number };
	/** Height that sits in the middle of the canvas. */
	centre: number;
};
