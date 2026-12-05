import { CanvasTexture, SRGBColorSpace } from 'three';

/** One word on a card, drawn at the page's own colours. `paint` again when they change. */
export function tokenTexture(text: string, width: number, height: number) {
	const canvas = document.createElement('canvas');
	canvas.width = width * 8;
	canvas.height = height * 8;
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	texture.anisotropy = 8;

	function paint(background: string, ink: string) {
		const context = canvas.getContext('2d')!;
		context.fillStyle = background;
		context.fillRect(0, 0, canvas.width, canvas.height);
		context.fillStyle = ink;
		context.font = `500 ${canvas.height * 0.46}px 'IBM Plex Mono', monospace`;
		context.textAlign = 'center';
		context.textBaseline = 'middle';
		context.fillText(text, canvas.width / 2, canvas.height / 2, canvas.width * 0.94);
		texture.needsUpdate = true;
	}

	return { texture, paint };
}
