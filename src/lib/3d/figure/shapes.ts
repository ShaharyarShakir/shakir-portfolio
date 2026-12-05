/** Helpers for figures that face the camera: `u` runs to screen-right, `w` towards the viewer. */
import type { Label, Point, Segment, Solid } from './types';

export const YAW = Math.PI / 4;
const k = Math.SQRT1_2;
export const at = (u: number, y: number, w: number): Point => [(u + w) * k, y, (w - u) * k];

/** A block standing on `y`. */
export type Block = { u: number; y: number; w: number; width: number; height: number; depth: number };

export function edges({ u, y, w, width, height, depth }: Block): Segment[] {
	const corners = (h: number) =>
		[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => at(u + (x * width) / 2, y + h, w + (z * depth) / 2));
	const low = corners(0);
	const high = corners(height);
	return low.flatMap((p, i): Segment[] => [[p, low[(i + 1) % 4]], [high[i], high[(i + 1) % 4]], [p, high[i]]]);
}

export const solid = ({ u, y, w, width, height, depth }: Block, part?: string, material: Solid['material'] = 'body'): Solid => ({
	position: at(u, y + height / 2, w),
	box: [width, height, depth],
	yaw: YAW,
	material,
	flatFront: true,
	part,
});

/** A word printed on the front face of a block, or at a point of its own. */
export const label = (text: string, u: number, y: number, w: number, width: number, height: number): Label => ({
	text,
	position: at(u, y, w + 0.6),
	size: [width, height],
	yaw: YAW,
});

/** The ink lines along a route. */
export const polyline = (path: Point[]): Segment[] => path.slice(1).map((p, i) => [path[i], p]);
