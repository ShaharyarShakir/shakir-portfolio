<script lang="ts">
	import { T, useTask, useThrelte } from '@threlte/core';
	import { interactivity } from '@threlte/extras';
	import { onDestroy } from 'svelte';
	import { BackSide, Color, InstancedMesh, MeshBasicMaterial, Object3D, SphereGeometry, type PerspectiveCamera } from 'three';
	import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
	import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
	import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
	import { theme } from '$lib/notebook/theme.svelte';
	import { BASE, DIE, inPaths, outPaths, strokes, type Point } from './geometry';
	import { solidMaterial } from './solid';

	let {
		visible,
		still,
		pointer,
		run,
		onphase,
		onpart,
		comic,
	}: {
		visible: boolean;
		/** Reduced motion: show the finished figure and do not animate. */
		still: boolean;
		/** -0.5 … 0.5 across the figure. */
		pointer: { x: number; y: number };
		/** Bump to sketch again. */
		run: number;
		onphase: (phase: string) => void;
		onpart: (part: string | null) => void;
		/** Comic print style: halftone, heavy ink, misregistered colour, posed at 12 a second. */
		comic: boolean;
	} = $props();

	const DRAWN = 3.6;
	const COMPILE_AT = 3.9;
	const RUNNING_AT = 5.1;

	const { size, invalidate } = useThrelte();
	interactivity();

	const line = (wobble: number, width: number) => {
		const geometry = new LineSegmentsGeometry().setPositions(strokes(wobble));
		const material = new LineMaterial({ linewidth: width, transparent: true });
		const object = new LineSegments2(geometry, material);
		return { geometry, material, object, count: geometry.attributes.instanceStart.count };
	};
	const pencil = [line(1.4, 1), line(2.2, 0.7)];
	const clean = line(0, 1.4);
	// Two colour plates that print slightly off the ink one, and a loose second ink pass.
	const plates = [line(0, 2.6), line(0, 2.6)];
	const loose = line(0.9, 1.1);
	// Along the camera's right-hand side, so an offset reads as sideways on screen.
	const RIGHT = [0.7071, 0, -0.7071];

	const body = solidMaterial();
	const die = solidMaterial();

	const PULSES = 18;
	const dotGeometry = new SphereGeometry(2.8, 10, 8);
	const dotMaterial = new MeshBasicMaterial();
	const pulses = new InstancedMesh(dotGeometry, dotMaterial, PULSES);
	pulses.frustumCulled = false;
	const dummy = new Object3D();
	// A slightly larger copy seen from inside gives each dot an ink rim.
	const rimMaterial = new MeshBasicMaterial({ side: BackSide });
	const rims = new InstancedMesh(dotGeometry, rimMaterial, PULSES);
	rims.frustumCulled = false;

	function along(path: Point[], t: number) {
		const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[2] - path[i][2]));
		let left = t * lengths.reduce((a, b) => a + b, 0);
		let i = 0;
		while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++];
		const k = lengths[i] ? left / lengths[i] : 0;
		const [a, b] = [path[i], path[i + 1]];
		return [a[0] + (b[0] - a[0]) * k, a[2] + (b[2] - a[2]) * k];
	}

	let time = 0;
	let phase = '';
	const tilt = { x: 0, y: 0 };
	let group = $state.raw<Object3D>();

	function paint() {
		// "On twos": the drawing changes pose 12 times a second; the pointer tilt stays smooth.
		const pose = comic && !still ? Math.floor(time * 12) / 12 : time;
		const progress = Math.min(1, pose / DRAWN);
		const compiled = Math.min(1, Math.max(0, (pose - COMPILE_AT) / (RUNNING_AT - COMPILE_AT)));
		// The misprint is widest as the figure compiles, then eases back. It never blinks.
		const hit = pose < RUNNING_AT ? compiled : Math.exp(-(pose - RUNNING_AT) * 2.5);
		for (const [i, stroke] of pencil.entries()) {
			stroke.geometry.instanceCount = Math.floor(stroke.count * progress);
			// In comic style one construction line is left showing through.
			const rest = comic && !i ? 0.35 : 0;
			stroke.material.opacity = (i ? 0.4 : 0.85) * (1 - compiled) + rest * compiled;
			stroke.object.visible = compiled < 1 || rest > 0;
		}
		clean.material.opacity = compiled;
		clean.object.visible = compiled > 0;
		for (const [i, plate] of plates.entries()) {
			const shift = (i ? -1 : 1) * (1.6 + 6 * hit);
			plate.object.position.set(RIGHT[0] * shift, 0, RIGHT[2] * shift);
			// The blue plate is only there for the hit.
			plate.material.opacity = compiled * (i ? 0.8 * hit : 0.85);
			plate.object.visible = comic && plate.material.opacity > 0.01;
		}
		loose.material.opacity = compiled * 0.7;
		loose.object.visible = comic && compiled > 0;
		body.uniforms.uSweep.value = die.uniforms.uSweep.value = -190 + 380 * compiled;

		pulses.visible = pose >= RUNNING_AT;
		rims.visible = comic && pulses.visible;
		for (let i = 0; i < PULSES; i++) {
			const t = (pose * 0.42 + i / PULSES) % 1;
			const lane = (i * 3) % inPaths.length;
			// Half the dots arrive on the left, half leave on the right.
			const [x, z] = along(i % 2 ? outPaths[lane] : inPaths[lane], (t * 2) % 1);
			dummy.position.set(x, 2, z);
			dummy.scale.setScalar(comic ? 1.25 : 1);
			dummy.updateMatrix();
			pulses.setMatrixAt(i, dummy.matrix);
			dummy.scale.setScalar(1.8);
			dummy.updateMatrix();
			rims.setMatrixAt(i, dummy.matrix);
		}
		rims.instanceMatrix.needsUpdate = true;
		pulses.instanceMatrix.needsUpdate = true;

		const next =
			time < DRAWN
				? `sketching… ${Math.round(progress * 100)}%`
				: time < RUNNING_AT
					? 'compiling sketch → render'
					: 'running · data flowing';
		if (next !== phase) onphase((phase = next));

		if (group) {
			// A slow turn so the depth reads without touching it, plus the pointer.
			const sway = still ? 0 : Math.sin(pose * 0.45) * 0.32;
			group.rotation.set(tilt.y * 0.35, sway + tilt.x * 0.9, 0);
			// It lies flat while sketched, then rises off the page as it compiles.
			const eased = compiled * compiled * (3 - 2 * compiled);
			group.scale.y = 0.12 + 0.88 * eased;
			group.position.y = Math.sin(eased * Math.PI) * 14;
		}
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

	$effect(() => {
		void run;
		time = still ? RUNNING_AT + 1 : 0;
		paint();
		invalidate();
	});

	$effect(() => {
		clean.material.linewidth = comic ? 3 : 1.4;
		for (const material of [body, die]) {
			material.uniforms.uComic.value = comic ? 1 : 0;
			material.uniforms.uCell.value = 7 * Math.min(devicePixelRatio, 2);
		}
		paint();
		invalidate();
	});

	// The materials read the same CSS tokens as the page.
	$effect(() => {
		void theme.dark;
		const styles = getComputedStyle(document.documentElement);
		const token = (name: string) => new Color(styles.getPropertyValue(name).trim());
		for (const stroke of pencil) stroke.material.color = token('--graphite');
		clean.material.color = token('--ink');
		body.uniforms.uColor.value = token('--card');
		die.uniforms.uColor.value = token('--ink');
		body.uniforms.uShade.value = token('--ink');
		die.uniforms.uShade.value = token('--paper');
		dotMaterial.color = token('--accent');
		rimMaterial.color = token('--ink');
		loose.material.color = token('--ink');
		plates[0].material.color = token('--accent');
		plates[1].material.color = token('--blue');
		body.uniforms.uTint.value = token('--accent');
		die.uniforms.uTint.value = token('--accent');
		invalidate();
	});

	onDestroy(() => {
		for (const stroke of [...pencil, clean, ...plates, loose]) {
			stroke.geometry.dispose();
			stroke.material.dispose();
		}
		for (const item of [body, die, dotGeometry, dotMaterial, rimMaterial]) item.dispose();
		pulses.dispose();
		rims.dispose();
	});

	// Perspective view, backed off far enough to keep the whole board inside the canvas.
	const FOV = 30;
	const distance = $derived.by(() => {
		const half = Math.tan((FOV * Math.PI) / 360);
		return Math.max(215 / (2 * half), 385 / (2 * half * ($size.width / $size.height || 1)));
	});
	const direction = [0.6, 0.53, 0.6];
	const part = (name: string) => ({
		// Only the nearest part under the pointer answers.
		onpointerover: (event: { stopPropagation: () => void }) => {
			event.stopPropagation();
			onpart(name);
		},
		onpointerout: () => onpart(null),
	});
</script>

<T.PerspectiveCamera
	makeDefault
	position={direction.map((d) => d * distance) as Point}
	fov={FOV}
	near={1}
	far={6000}
	oncreate={(camera) => camera.lookAt(0, 0, 0)}
	onupdate={(camera: PerspectiveCamera) => camera.lookAt(0, 0, 0)}
/>

<T.Group oncreate={(ref) => void (group = ref)}>
	<T.Mesh position.y={BASE.height / 2} material={body} {...part('the package')}>
		<T.BoxGeometry args={[BASE.half * 2, BASE.height, BASE.half * 2]} />
	</T.Mesh>
	<T.Mesh position.y={BASE.height + DIE.height / 2} material={die} {...part('the die')}>
		<T.BoxGeometry args={[DIE.half * 2, DIE.height, DIE.half * 2]} />
	</T.Mesh>

	<!-- Invisible strips so the thin traces are easy to hover. -->
	<T.Mesh position={[-132, 0, 0]} {...part('traces — data in')}>
		<T.BoxGeometry args={[56, 2, 170]} />
		<T.MeshBasicMaterial visible={false} />
	</T.Mesh>
	<T.Mesh position={[0, 0, -132]} {...part('traces — data out')}>
		<T.BoxGeometry args={[170, 2, 56]} />
		<T.MeshBasicMaterial visible={false} />
	</T.Mesh>

	{#each [...pencil, ...plates, clean, loose] as stroke (stroke.object.uuid)}
		<T is={stroke.object} />
	{/each}
	<T is={rims} />
	<T is={pulses} />
</T.Group>
