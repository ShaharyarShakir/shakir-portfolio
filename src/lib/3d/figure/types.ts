/** A figure as plain data. y is up. No three.js here, so pages can import it before 3D loads. */
export type Point = [number, number, number];
export type Segment = [Point, Point];

export type Solid = {
	position: Point;
	/** A box of [width, height, depth], an upright cylinder of [radius, height], or a ball. */
	box?: Point;
	cylinder?: [number, number];
	sphere?: number;
	/** Turn about the upright axis, in radians. */
	yaw?: number;
	material: 'body' | 'die' | 'node';
	/** Leave the +z face unshaded, for the front of a device. */
	flatFront?: boolean;
	/** Handwritten label shown on hover. */
	part?: string;
};

/** A flat picture facing +z before `yaw`. With several slides it changes between them. */
export type Screen = {
	position: Point;
	size: [number, number];
	yaw: number;
	slides: { src: string; name: string }[];
};

/** A line of words written one at a time. The first `prompt` words are there from the start. */
export type Sentence = {
	prompt: number;
	tokens: { text: string; position: Point; size: [number, number]; yaw: number; attention: Segment[] }[];
};

/** A printed word facing +z before `yaw`. */
export type Label = { text: string; position: Point; size: [number, number]; yaw: number };

/** A block that travels from stop to stop, waiting at each. */
export type Carrier = {
	stops: Point[];
	/** Size of the block. */
	core: number;
	/** A frame around the block, relative to its centre, present from stop `packedFrom`. */
	crate: Segment[];
	packedFrom: number;
	part: string;
	/** One lamp per stop; it stays lit once the block has been there. */
	lamps: Point[];
};

export type FigureDef = {
	/** Ink lines, in drawing order. */
	segments: Segment[];
	/** Fine lines that stay light, drawn along with the ink ones. */
	thin?: Segment[];
	/** Balls that light up column by column while a word is worked out. */
	neurons?: { position: Point; radius: number; layer: number }[];
	solids: Solid[];
	screens?: Screen[];
	sentence?: Sentence;
	/** Words shown once the figure has compiled. */
	labels?: Label[];
	carrier?: Carrier;
	/** Cubes that take turns failing and being replaced. */
	pods?: { places: Point[]; size: number };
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
