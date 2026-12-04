<script module lang="ts">
	/** Where a layer's right and left corners are on the canvas, in CSS pixels. */
	export type Anchor = { shown: boolean; x: number; y: number };
</script>

<script lang="ts">
	import { T, useTask, useThrelte } from '@threlte/core';
	import { interactivity } from '@threlte/extras';
	import { onDestroy, untrack } from 'svelte';
	import { Color, Group, Mesh, MeshBasicMaterial, SphereGeometry, Vector3, type PerspectiveCamera } from 'three';
	import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
	import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
	import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
	import { theme } from '$lib/notebook/theme.svelte';
	import { solidMaterial } from '../figure/solid';
	import { strokes } from '../figure/strokes';
	import type { Segment } from '../figure/types';

	let {
		count,
		selected,
		visible,
		still,
		comic,
		pointer,
		run,
		onselect,
		onlanded,
		onanchors,
	}: {
		count: number;
		/** Index from the bottom, or -1. */
		selected: number;
		visible: boolean;
		still: boolean;
		comic: boolean;
		pointer: { x: number; y: number };
		run: number;
		onselect: (index: number) => void;
		onlanded: (landed: number) => void;
		onanchors: (anchors: Anchor[]) => void;
	} = $props();

	const HALF = 66;
	const THICK = 16;
	const GAP = 44;
	/** Seconds between layers, and how long each one takes to land. */
	const EVERY = 0.5;
	const FALL = 0.7;
	const SLIDE = 28;
	// Screen-right for a camera looking from +x +z.
	const RIGHT = [Math.SQRT1_2, 0, -Math.SQRT1_2];

	const { size, invalidate } = useThrelte();
	interactivity();

	// A canvas keeps its layer count for its whole life.
	// svelte-ignore state_referenced_locally
	const total = count;
	const height = (total - 1) * GAP + THICK;

	const corners: [number, number][] = [[-HALF, -HALF], [HALF, -HALF], [HALF, HALF], [-HALF, HALF]];
	const edges: Segment[] = corners.flatMap(([x, z], i) => {
		const [nx, nz] = corners[(i + 1) % 4];
		return [
			[[x, THICK, z], [nx, THICK, nz]],
			[[x, 0, z], [nx, 0, nz]],
			[[x, 0, z], [x, THICK, z]],
		] as Segment[];
	});
	/** Rules on the top face, a different number on each neighbouring layer. */
	const rules = (index: number): Segment[] => {
		const n = (index % 3) + 2;
		return Array.from({ length: n }, (_, i) => {
			const x = -HALF + (2 * HALF * (i + 1)) / (n + 1);
			return [[x, THICK + 0.3, -HALF + 14], [x, THICK + 0.3, HALF - 14]] as Segment;
		});
	};

	const line = (segments: Segment[], wobble: number, width: number) => {
		const geometry = new LineSegmentsGeometry().setPositions(strokes(segments, wobble));
		const material = new LineMaterial({ linewidth: width, transparent: true });
		const object = new LineSegments2(geometry, material);
		return { geometry, material, object, count: geometry.attributes.instanceStart.count };
	};

	const layers = Array.from({ length: total }, (_, i) => {
		const segments = [...edges, ...rules(i)];
		return {
			solid: solidMaterial(),
			pencil: line(segments, 1.3, 1),
			clean: line(segments, 0, 1.4),
			// A colour plate printed slightly off the ink one, for comic style.
			plate: line(edges, 0, 2.6),
			group: null as Group | null,
			slide: 0,
		};
	});

	const dotGeometry = new SphereGeometry(4, 12, 10);
	// Drawn over the layers, so the pulse reads as rising through them.
	const dotMaterial = new MeshBasicMaterial({ depthTest: false, transparent: true });
	const dots = [0, 1, 2].map(() => {
		const dot = new Mesh(dotGeometry, dotMaterial);
		dot.renderOrder = 5;
		return dot;
	});

	let tower: Group | undefined;
	let camera: PerspectiveCamera | undefined;
	let time = 0;
	let landed = -1;
	const tilt = { x: 0, y: 0 };
	const colours = { ink: new Color(), accent: new Color() };

	const FOV = 24;
	const DIRECTION = new Vector3(0.6, 0.46, 0.6).normalize();
	/** World size that must stay inside the canvas. */
	const FRAME = { width: 250, height: 385 };

	function aim() {
		if (!camera || !$size.width || !$size.height) return;
		const aspect = $size.width / $size.height;
		const half = Math.tan((FOV * Math.PI) / 360);
		const distance = Math.max(FRAME.height / (2 * half), FRAME.width / (2 * half * aspect));
		camera.position.copy(DIRECTION).multiplyScalar(distance);
		camera.lookAt(0, 0, 0);
		camera.aspect = aspect;
		camera.updateProjectionMatrix();
		camera.updateMatrixWorld();
	}

	const point = new Vector3();
	function anchor(group: Group, shown: boolean): Anchor {
		// The right-hand corner of the layer, halfway up its side.
		point.set(HALF, THICK / 2, -HALF);
		group.localToWorld(point).project(camera!);
		return { shown, x: ((point.x + 1) / 2) * $size.width, y: ((1 - point.y) / 2) * $size.height };
	}

	function paint() {
		if (!tower || !camera) return;
		aim();
		// "On twos": poses change 12 times a second; the tilt and slide stay smooth.
		const pose = comic && !still ? Math.floor(time * 12) / 12 : time;
		tower.rotation.y = (still ? 0 : Math.sin(time * 0.4) * 0.12) + tilt.x * 0.7;
		tower.rotation.x = tilt.y * 0.2;

		let done = 0;
		const anchors: Anchor[] = [];
		for (const [i, layer] of layers.entries()) {
			const { group, solid, pencil, clean, plate } = layer;
			if (!group) return;
			const p = still ? 1 : Math.min(1, Math.max(0, (pose - i * EVERY) / FALL));
			// Sketched on the way down, compiled as it arrives.
			const compiled = Math.min(1, Math.max(0, (p - 0.55) / 0.45));
			if (p >= 1) done++;
			const isOn = selected === i;
			const target = isOn ? SLIDE : 0;
			layer.slide = still ? target : layer.slide + (target - layer.slide) * 0.18;

			group.visible = p > 0;
			const drop = Math.pow(1 - p, 3) * 90;
			group.position.set(RIGHT[0] * layer.slide, i * GAP - height / 2 + drop, RIGHT[2] * layer.slide);
			pencil.geometry.instanceCount = Math.floor(pencil.count * Math.min(1, p * 1.8));
			pencil.material.opacity = 0.85 * (1 - compiled);
			pencil.object.visible = compiled < 1;
			clean.material.opacity = compiled;
			clean.material.linewidth = comic ? 2.6 : 1.4;
			clean.material.color = isOn ? colours.accent : colours.ink;
			clean.object.visible = compiled > 0;
			plate.object.position.set(RIGHT[0] * 2.5, 0, RIGHT[2] * 2.5);
			plate.material.opacity = compiled * 0.85;
			plate.object.visible = comic && compiled > 0;
			solid.uniforms.uSweep.value = -190 + 380 * compiled;

			group.updateWorldMatrix(true, false);
			anchors[i] = anchor(group, p > 0.6);
		}

		const running = done === total;
		for (const [i, dot] of dots.entries()) {
			dot.visible = running && !still;
			const t = (pose * 0.35 + i / dots.length) % 1;
			dot.position.set(0, t * (height + 30) - height / 2 - 10, 0);
		}
		onanchors(anchors);
		if (done !== landed) onlanded((landed = done));
	}

	useTask(
		(delta) => {
			time += Math.min(delta, 0.05);
			tilt.x += (pointer.x - tilt.x) * 0.06;
			tilt.y += (pointer.y - tilt.y) * 0.06;
			paint();
		},
		{ running: () => visible && !still },
	);

	function repaint() {
		paint();
		invalidate();
	}

	$effect(() => {
		void run;
		time = 0;
		untrack(repaint);
	});

	// These change what is on screen even when nothing is animating.
	$effect(() => {
		void [selected, comic, still, $size.width, $size.height];
		untrack(repaint);
	});

	// The materials read the same CSS tokens as the page.
	$effect(() => {
		void theme.dark;
		const styles = getComputedStyle(document.documentElement);
		const token = (name: string) => new Color(styles.getPropertyValue(name).trim());
		colours.ink = token('--ink');
		colours.accent = token('--accent');
		for (const layer of layers) {
			layer.solid.uniforms.uColor.value = token('--card');
			layer.solid.uniforms.uShade.value = colours.ink;
			layer.solid.uniforms.uTint.value = colours.accent;
			layer.pencil.material.color = token('--graphite');
			layer.plate.material.color = colours.accent;
		}
		dotMaterial.color = colours.accent;
		untrack(repaint);
	});

	$effect(() => {
		for (const layer of layers) {
			layer.solid.uniforms.uComic.value = comic ? 1 : 0;
			layer.solid.uniforms.uCell.value = 7 * Math.min(devicePixelRatio, 2);
		}
		invalidate();
	});

	onDestroy(() => {
		for (const { solid, pencil, clean, plate } of layers) {
			solid.dispose();
			for (const stroke of [pencil, clean, plate]) {
				stroke.geometry.dispose();
				stroke.material.dispose();
			}
		}
		dotGeometry.dispose();
		dotMaterial.dispose();
		document.body.style.cursor = '';
	});
</script>

<T.PerspectiveCamera
	makeDefault
	manual
	fov={FOV}
	near={1}
	far={6000}
	oncreate={(ref: PerspectiveCamera) => {
		camera = ref;
		queueMicrotask(repaint);
	}}
/>

<T.Group
	oncreate={(ref: Group) => {
		tower = ref;
		queueMicrotask(repaint);
	}}
>
	{#each layers as layer, i (i)}
		<T.Group
			oncreate={(ref: Group) => {
				layer.group = ref;
				queueMicrotask(repaint);
			}}
		>
			<T.Mesh
				position.y={THICK / 2}
				material={layer.solid}
				onclick={(event: { stopPropagation: () => void }) => {
					event.stopPropagation();
					onselect(i);
				}}
				onpointerenter={() => (document.body.style.cursor = 'pointer')}
				onpointerleave={() => (document.body.style.cursor = '')}
			>
				<T.BoxGeometry args={[HALF * 2, THICK, HALF * 2]} />
			</T.Mesh>
			<T is={layer.pencil.object} />
			<T is={layer.plate.object} />
			<T is={layer.clean.object} />
		</T.Group>
	{/each}
	{#each dots as dot (dot.uuid)}
		<T is={dot} />
	{/each}
</T.Group>
