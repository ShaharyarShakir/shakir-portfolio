<script lang="ts">
	import { T, useTask, useThrelte } from '@threlte/core';
	import { interactivity } from '@threlte/extras';
	import { onDestroy, untrack } from 'svelte';
	import {
		BoxGeometry,
		Color,
		InstancedBufferAttribute,
		InstancedMesh,
		Matrix4,
		Quaternion,
		ShaderMaterial,
		Vector3,
		type Group,
		type PerspectiveCamera,
	} from 'three';
	import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
	import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
	import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
	import { theme } from '$lib/notebook/theme.svelte';
	import { strokes } from '../figure/strokes';
	import type { Segment } from '../figure/types';

	let {
		weeks,
		selected,
		visible,
		still,
		comic,
		pointer,
		run,
		pinned,
		onselect,
		onpick,
		onmiss,
		onnote,
	}: {
		/** Contributions per day; weeks run Sunday to Saturday, oldest first. */
		weeks: number[][];
		/** Flat day index, or -1. */
		selected: number;
		visible: boolean;
		still: boolean;
		comic: boolean;
		pointer: { x: number; y: number };
		run: number;
		/** The selected day was clicked: it rises, the rest dim and the camera moves in. */
		pinned: boolean;
		onselect: (index: number) => void;
		/** A building was clicked. */
		onpick: (index: number) => void;
		/** A click in the canvas that missed every building. */
		onmiss: () => void;
		/** Where, in CSS pixels, the note for the pinned day goes; null when there is none. */
		onnote: (at: { x: number; y: number } | null) => void;
	} = $props();

	const CELL = 8;
	const FOOT = 6.6;
	const LOT = 0.8;
	const TALL = 46;
	const FOV = 22;
	const DIRECTION = new Vector3(0.2, 0.5, 0.82).normalize();
	/** Seconds each building waits per step across the grid, and how long it takes to rise. */
	const STEP = 0.032;
	const RISE = 0.6;
	/** How far a pinned building lifts, how much the rest fade, and how close the camera comes. */
	const LIFT = 12;
	const DIM = 0.6;
	const CLOSER = 0.5;

	const { size, invalidate } = useThrelte();
	interactivity();

	// A canvas keeps its data for its whole life.
	// svelte-ignore state_referenced_locally
	const data = weeks;
	const columns = data.length;
	const days = data.flatMap((week, w) => week.map((count, d) => ({ w, d, count })));
	const peak = Math.max(1, ...days.map((day) => day.count));
	const target = days.map(({ count }) => (count ? 4 + TALL * Math.sqrt(count / peak) : LOT));
	const state = days.map(({ count }) => (count === 0 ? 0 : count >= peak * 0.6 ? 2 : 1));

	const spanX = columns * CELL;
	const spanZ = 7 * CELL;
	const px = (w: number) => (w - (columns - 1) / 2) * CELL;
	const pz = (d: number) => (d - 3) * CELL;

	const geometry = new BoxGeometry(1, 1, 1);
	const kind = new InstancedBufferAttribute(new Float32Array(days.length), 1);
	geometry.setAttribute('aState', kind);

	const material = new ShaderMaterial({
		uniforms: {
			uPaper: { value: new Color() },
			uCard: { value: new Color() },
			uInk: { value: new Color() },
			uAccent: { value: new Color() },
			uGraphite: { value: new Color() },
			uComic: { value: 0 },
			uCell: { value: 7 },
			uLine: { value: 0.5 },
			uDim: { value: 0 },
		},
		vertexShader: /* glsl */ `
			attribute float aState;
			varying vec3 vFace;
			varying vec3 vLocal;
			varying vec3 vHalf;
			varying float vState;
			void main() {
				vec3 scale = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
				vLocal = position * scale;
				vHalf = 0.5 * scale;
				vFace = normal;
				vState = aState;
				gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0);
			}
		`,
		fragmentShader: /* glsl */ `
			uniform vec3 uPaper;
			uniform vec3 uCard;
			uniform vec3 uInk;
			uniform vec3 uAccent;
			uniform vec3 uGraphite;
			uniform float uComic;
			uniform float uCell;
			uniform float uLine;
			uniform float uDim;
			varying vec3 vFace;
			varying vec3 vLocal;
			varying vec3 vHalf;
			varying float vState;
			void main() {
				float empty = step(vState, 0.5);
				float lit = step(1.5, vState);
				float top = step(0.5, vFace.y);
				float facing = step(0.5, abs(vFace.x));
				float side = 1.0 - top;

				// An edge is where a face is within a line's width of two of its three limits.
				vec3 gap = vHalf - abs(vLocal);
				vec3 near = step(gap, vec3(uLine));
				float edge = step(1.5, near.x + near.y + near.z);

				vec3 colour = mix(top > 0.5 ? uPaper : uCard, uAccent, lit * top);
				colour = mix(colour, uAccent, step(2.5, vState) * top);
				if (side > 0.5 && facing < 0.5) colour = uPaper;

				float hatch = step(mod(gl_FragCoord.x + gl_FragCoord.y, 6.0), 1.1);
				float tone = side * (0.1 + 0.2 * hatch + 0.12 * facing);
				if (uComic > 0.5) {
					// Dots on a grid turned 45 degrees; their size carries the tone.
					vec2 grid = mat2(0.7071, -0.7071, 0.7071, 0.7071) * gl_FragCoord.xy / uCell;
					float radius = sqrt((side * (0.22 + 0.34 * facing)) / 3.1416);
					float ink = 1.0 - smoothstep(radius - 0.7 / uCell, radius + 0.7 / uCell, length(fract(grid) - 0.5));
					colour = mix(colour, uInk, ink * 0.9);
				} else {
					colour = mix(colour, uInk, tone);
				}

				vec3 line = mix(uInk, uGraphite, empty);
				// Empty lots are drawn lightly; buildings in full ink.
				colour = mix(colour, line, edge * (1.0 - 0.45 * empty));
				// Everything but the pinned day fades back into the paper.
				colour = mix(colour, uPaper, uDim * (1.0 - step(2.5, vState)));
				gl_FragColor = vec4(colour, 1.0);
				#include <colorspace_fragment>
			}
		`,
	});

	const mesh = new InstancedMesh(geometry, material, days.length);
	mesh.frustumCulled = false;

	// The edge of the plot, drawn like the rest of the figures.
	const margin = 8;
	const plot: Segment[] = [
		[[-spanX / 2 - margin, 0, -spanZ / 2 - margin], [spanX / 2 + margin, 0, -spanZ / 2 - margin]],
		[[spanX / 2 + margin, 0, -spanZ / 2 - margin], [spanX / 2 + margin, 0, spanZ / 2 + margin]],
		[[spanX / 2 + margin, 0, spanZ / 2 + margin], [-spanX / 2 - margin, 0, spanZ / 2 + margin]],
		[[-spanX / 2 - margin, 0, spanZ / 2 + margin], [-spanX / 2 - margin, 0, -spanZ / 2 - margin]],
	];
	const border = (wobble: number, width: number) => {
		const lineGeometry = new LineSegmentsGeometry().setPositions(strokes(plot, wobble));
		const lineMaterial = new LineMaterial({ linewidth: width, transparent: true });
		return { geometry: lineGeometry, material: lineMaterial, object: new LineSegments2(lineGeometry, lineMaterial) };
	};
	const pencil = border(1.2, 1);
	const clean = border(0, 1.4);

	let city: Group | undefined;
	let camera: PerspectiveCamera | undefined;
	let time = 0;
	const tilt = { x: 0, y: 0 };
	/** 0 to 1: how far into the pinned view, and the day it is about. */
	let focus = 0;
	let focusDay = -1;
	let noted = false;
	const matrix = new Matrix4();
	const spin = new Quaternion();
	const place = new Vector3();
	const scale = new Vector3();
	const colours = { ink: new Color(), accent: new Color() };

	// The plot's edge is part of the picture, so it has to fit too.
	const corners = [-1, 1].flatMap((x) =>
		[0, 1].flatMap((y) => [-1, 1].map((z) => new Vector3(x * (spanX / 2 + margin), y * (4 + TALL), z * (spanZ / 2 + margin)))),
	);
	const probe = new Vector3();

	/** Pulls the camera back until every corner of the city is inside the canvas. */
	function aim() {
		if (!camera || !$size.width || !$size.height) return;
		const aspect = $size.width / $size.height;
		camera.aspect = aspect;
		camera.updateProjectionMatrix();
		const centre = new Vector3(0, 8, 0);
		let distance = spanX;
		const day = days[focusDay];
		for (let pass = 0; pass < 4; pass++) {
			camera.position.copy(DIRECTION).multiplyScalar(distance).add(centre);
			camera.lookAt(centre);
			camera.updateMatrixWorld();
			let reach = 0;
			for (const corner of corners) {
				probe.copy(corner).project(camera);
				reach = Math.max(reach, Math.abs(probe.x), Math.abs(probe.y));
			}
			distance *= reach / 0.94;
		}
		if (day && focus > 0) {
			const f = ease(focus);
			centre.lerp(place.set(px(day.w), target[focusDay] / 2, pz(day.d)), f);
			distance *= 1 - CLOSER * f;
		}
		camera.position.copy(DIRECTION).multiplyScalar(distance).add(centre);
		camera.lookAt(centre);
		camera.updateMatrixWorld();
		// One CSS pixel in world units at the city, so ink lines keep their weight at any size.
		const perPixel = (2 * distance * Math.tan((FOV * Math.PI) / 360)) / $size.height;
		material.uniforms.uLine.value = (comic ? 1.1 : 0.7) * perPixel;
	}

	const ease = (p: number) => 1 - Math.pow(1 - p, 3);

	function paint() {
		if (!city || !camera) return;
		aim();
		// "On twos": poses change 12 times a second; the tilt stays smooth.
		const pose = comic && !still ? Math.floor(time * 12) / 12 : time;
		city.rotation.y = (still ? 0 : Math.sin(time * 0.35) * 0.05) + tilt.x * 0.25;
		city.rotation.x = tilt.y * 0.08;

		for (const [i, { w, d }] of days.entries()) {
			const p = still ? 1 : Math.min(1, Math.max(0, (pose - (w + d * 0.5) * STEP) / RISE));
			const height = Math.max(0.001, target[i] * ease(p));
			place.set(px(w), height / 2, pz(d));
			scale.set(FOOT, height, FOOT);
			mesh.setMatrixAt(i, matrix.compose(place, spin, scale));
		}
		if (focusDay >= 0 && focus > 0) {
			const { w, d } = days[focusDay];
			const p = still ? 1 : Math.min(1, Math.max(0, (pose - (w + d * 0.5) * STEP) / RISE));
			const height = target[focusDay] * ease(p) + LIFT * ease(focus);
			place.set(px(w), height / 2, pz(d));
			scale.set(FOOT, height, FOOT);
			mesh.setMatrixAt(focusDay, matrix.compose(place, spin, scale));
			// The note sits just above the roof.
			place.set(px(w), height + 2, pz(d));
			city.updateMatrixWorld();
			city.localToWorld(place).project(camera);
		}
		mesh.instanceMatrix.needsUpdate = true;
		material.uniforms.uDim.value = DIM * ease(focus);
		const show = pinned && focus > 0.6;
		if (show) onnote({ x: ((place.x + 1) / 2) * $size.width, y: ((1 - place.y) / 2) * $size.height });
		else if (noted) onnote(null);
		noted = show;

		// The plot's edge is drawn first, then inked.
		const sketched = still ? 1 : Math.min(1, time / 0.8);
		pencil.object.visible = sketched < 1;
		pencil.geometry.instanceCount = Math.floor(pencil.geometry.attributes.instanceStart.count * sketched);
		pencil.material.opacity = 0.85 * (1 - sketched);
		clean.material.opacity = sketched;
		clean.material.linewidth = comic ? 2.4 : 1.4;
		clean.object.visible = sketched > 0;
	}

	function mark() {
		for (const [i, base] of state.entries()) kind.setX(i, i === selected ? 3 : base);
		kind.needsUpdate = true;
	}

	useTask(
		(delta) => {
			time += Math.min(delta, 0.05);
			focus = Math.min(1, Math.max(0, focus + (pinned ? 1 : -1) * Math.min(delta, 0.05) * 2.5));
			if (!pinned && focus === 0) focusDay = -1;
			tilt.x += (pointer.x - tilt.x) * 0.06;
			tilt.y += (pointer.y - tilt.y) * 0.06;
			paint();
		},
		{ running: () => visible && !still },
	);

	function repaint() {
		mark();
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

	$effect(() => {
		if (pinned) focusDay = selected;
		// Reduced motion goes straight to the pinned view and back.
		if (still) {
			focus = pinned ? 1 : 0;
			if (!pinned) focusDay = -1;
		}
		untrack(repaint);
	});

	// The materials read the same CSS tokens as the page.
	$effect(() => {
		void theme.dark;
		const styles = getComputedStyle(document.documentElement);
		const token = (name: string) => new Color(styles.getPropertyValue(name).trim());
		colours.ink = token('--ink');
		colours.accent = token('--accent');
		material.uniforms.uPaper.value = token('--paper');
		material.uniforms.uCard.value = token('--card');
		material.uniforms.uInk.value = colours.ink;
		material.uniforms.uAccent.value = colours.accent;
		material.uniforms.uGraphite.value = token('--graphite');
		pencil.material.color = token('--graphite');
		clean.material.color = colours.ink;
		untrack(repaint);
	});

	$effect(() => {
		material.uniforms.uComic.value = comic ? 1 : 0;
		material.uniforms.uCell.value = 7 * Math.min(devicePixelRatio, 2);
		invalidate();
	});

	onDestroy(() => {
		mesh.dispose();
		geometry.dispose();
		material.dispose();
		for (const stroke of [pencil, clean]) {
			stroke.geometry.dispose();
			stroke.material.dispose();
		}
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
		city = ref;
		queueMicrotask(repaint);
	}}
>
	<T
		is={mesh}
		onpointermove={(event: { instanceId?: number; stopPropagation: () => void }) => {
			event.stopPropagation();
			// While a day is pinned, hovering does not move away from it.
			if (event.instanceId !== undefined && !pinned) onselect(event.instanceId);
		}}
		onclick={(event: { instanceId?: number }) => event.instanceId !== undefined && onpick(event.instanceId)}
		onpointermissed={onmiss}
		onpointerenter={() => (document.body.style.cursor = 'crosshair')}
		onpointerleave={() => (document.body.style.cursor = '')}
	/>
	<T is={pencil.object} />
	<T is={clean.object} />
</T.Group>
