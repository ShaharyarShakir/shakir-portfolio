import { CanvasTexture, SRGBColorSpace } from 'three';

/** Canvas pixels per world unit. */
const SHARP = 6;

export type Page = {
	/** How many words are written. */
	written: number;
	/** How strongly each written word is highlighted, from 0 to 1. */
	attention: number[];
};

/** The screen a sentence is written onto, wrapped over a few lines. Paint again as it changes. */
export function sentenceTexture(words: string[], width: number, height: number) {
	const canvas = document.createElement('canvas');
	canvas.width = width * SHARP;
	canvas.height = height * SHARP;
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	texture.anisotropy = 8;

	function paint({ written, attention }: Page, colours: { card: string; ink: string; accent: string }) {
		const context = canvas.getContext('2d')!;
		const size = canvas.height * 0.25;
		const line = canvas.height * 0.3;
		const left = canvas.width * 0.06;
		context.fillStyle = colours.card;
		context.fillRect(0, 0, canvas.width, canvas.height);
		context.font = `500 ${size}px 'IBM Plex Mono', monospace`;
		context.textBaseline = 'middle';
		const space = context.measureText(' ').width;

		let x = left;
		let y = canvas.height / 2 - line;
		let cursor = { x, y };
		// Words not yet written still take their place, so nothing moves as the line fills.
		for (const [i, word] of words.entries()) {
			const wide = context.measureText(word).width;
			if (x > left && x + wide > canvas.width - left) {
				x = left;
				y += line;
			}
			if (i === written) cursor = { x, y };
			if (i < written) {
				if (attention[i]) {
					context.globalAlpha = 0.55 * attention[i];
					context.fillStyle = colours.accent;
					context.fillRect(x - space / 3, y - size * 0.65, wide + (space * 2) / 3, size * 1.3);
					context.globalAlpha = 1;
				}
				context.fillStyle = colours.ink;
				context.fillText(word, x, y);
				cursor = { x: x + wide + space / 3, y };
			}
			x += wide + space;
		}
		context.fillStyle = colours.accent;
		context.fillRect(cursor.x, cursor.y - size / 2, size * 0.12, size);
		texture.needsUpdate = true;
	}

	return { texture, paint };
}
