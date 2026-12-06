<script lang="ts">
	import { T, useTask, useThrelte } from '@threlte/core';
	import { interactivity } from '@threlte/extras';
	import { onDestroy } from 'svelte';
	import { BackSide, BoxGeometry, Color, Float32BufferAttribute, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, SphereGeometry, SRGBColorSpace, Texture, TextureLoader, type PerspectiveCamera } from 'three';
	import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
	import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
	import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
	import { theme } from '$lib/notebook/theme.svelte';
	import { screenMaterial } from './screen';
	import { sentenceTexture, type Page } from './sentence';
	import { solidMaterial } from './solid';
	import { strokes } from './strokes';
	import { tokenTexture } from './token';
	import type { FigureDef, Point } from './types';

	let {
		figure,
		visible,
		still,
		pointer,
		run,
		onphase,
		onpart,
		comic,
		quick = false,
	}: {
		figure: FigureDef;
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
		/** Arrived at by scrolling the journey: sketch and compile faster, then run at normal speed. */
		quick?: boolean;
	} = $props();

	const DRAWN = 3.6;
	const COMPILE_AT = 3.9;
	const RUNNING_AT = 5.1;
	/** How much faster a `quick` figure gets to running: about two seconds instead of five. */
	const PACE = 2.5;
	// "sketch again" is asked for, so it gets the full slow drawing.
	// svelte-ignore state_referenced_locally
	let fast = quick;
	let restarted = false;

	// A scene draws one figure for its whole life.
	// svelte-ignore state_referenced_locally
	const def = figure;

	const { size, invalidate } = useThrelte();
	interactivity();

	const line = (wobble: number, width: number, segments = def.segments) => {
		const geometry = new LineSegmentsGeometry().setPositions(strokes(segments, wobble));
		const material = new LineMaterial({ linewidth: width, transparent: true });
		const object = new LineSegments2(geometry, material);
		return { geometry, material, object, count: geometry.attributes.instanceStart.count };
	};
	const pencil = [line(1.4, 1), line(2.2, 0.7)];
	const clean = line(0, 1.4);
	const thin = def.thin ? line(0.5, 0.8, def.thin) : null;
	// Two colour plates that print slightly off the ink one, and a loose second ink pass.
	const plates = [line(0, 2.6), line(0, 2.6)];
	const loose = line(0.9, 1.1);
	// Along the camera's right-hand side, so an offset reads as sideways on screen.
	const RIGHT = [0.7071, 0, -0.7071];

	const body = solidMaterial();
	const die = solidMaterial();
	const bodyFront = solidMaterial(true);
	const dieFront = solidMaterial(true);
	const node = solidMaterial(false, true);
	const solidsOf = { body: [body, bodyFront], die: [die, dieFront], node: [node, node] };
	const materials = [body, bodyFront, die, dieFront, node];

	/** How long each screenshot stays up, and how long the change takes. */
	const HOLD = 4;
	const WIPE = 0.5;
	const loader = new TextureLoader();
	const screens = (def.screens ?? []).map((screen) => {
		const material = screenMaterial();
		const textures: Texture[] = screen.slides.map((slide) => {
			// A figure at rest is not redrawing, so ask for one when the picture lands.
			const texture = loader.load(slide.src, () => invalidate());
			texture.colorSpace = SRGBColorSpace;
			texture.anisotropy = 8;
			return texture;
		});
		material.uniforms.uMap.value = material.uniforms.uNext.value = textures[0];
		return { ...screen, material, textures, shown: 0 };
	});

	/** Time to write one word, the share of it spent paying attention, and the rest before starting over. */
	const STEP = 1.2;
	const LOOK = 0.55;
	const REST = 3;
	/** The highlight fades in over this many repaints, not one every frame. */
	const SHADES = 6;
	const sentence = def.sentence;
	const prompt = sentence?.prompt ?? 0;
	const output = sentence
		? { ...sentenceTexture(sentence.words, ...sentence.size), material: screenMaterial() }
		: null;
	if (output) output.material.uniforms.uMap.value = output.material.uniforms.uNext.value = output.texture;
	let page: Page = { written: 0, attention: [] };
	let sheet = { card: '', ink: '', accent: '' };
	let printed = '';

	/** An illustration, not a real model: nearer words and repeated ones get more. */
	function lookAt(words: string[], next: number, strength: number) {
		const bare = (word: string) => word.replace(/\W/g, '').toLowerCase();
		return words.slice(0, next).map((word, i) => {
			const weight = bare(word) === bare(words[next]) ? 1 : 1 / (next - i) ** 0.7;
			return Math.round(weight * strength * SHADES) / SHADES;
		});
	}

	function print() {
		if (!output || !sheet.card) return;
		output.paint(page, sheet);
		invalidate();
	}

	const labels = (def.labels ?? []).map((item) => {
		const { texture, paint: print } = tokenTexture(item.text, ...item.size);
		const material = screenMaterial();
		material.uniforms.uMap.value = material.uniforms.uNext.value = texture;
		return { ...item, texture, print, material };
	});

	/** How long the carried block waits at a stop, and how long it takes to move on. */
	const WAIT = 1.1;
	const TRAVEL = 0.7;
	const carrier = def.carrier;
	let load = $state.raw<Object3D>();
	let lit = $state(-1);
	const crate = carrier ? line(0, 1.6, carrier.crate) : null;
	const core = carrier ? new Mesh(new BoxGeometry(carrier.core, carrier.core, carrier.core), die) : null;

	function carry(since: number, compiled: number) {
		if (!carrier || !load || !crate) return;
		const last = carrier.stops.length - 1;
		const leg = WAIT + TRAVEL;
		// It rests one extra wait at the last stop before starting over.
		const t = still ? last * leg : since % (last * leg + WAIT * 2);
		const from = Math.min(last, Math.floor(t / leg));
		const k = from === last ? 0 : Math.max(0, (t - from * leg - WAIT) / TRAVEL);
		const to = Math.min(last, from + 1);
		const ease = k * k * (3 - 2 * k);
		const [a, b] = [carrier.stops[from], carrier.stops[to]];
		load.position.set(a[0] + (b[0] - a[0]) * ease, a[1] + (b[1] - a[1]) * ease + Math.sin(ease * Math.PI) * 16, a[2] + (b[2] - a[2]) * ease);
		load.visible = compiled === 1;
		crate.object.visible = from >= carrier.packedFrom;
		lit = compiled === 1 ? from : -1;
	}

	/** Seconds between failures, and the moments within one: broken, gone, back. */
	const EVERY = 3;
	const GONE = 1;
	const BACK = 1.5;
	const places = def.pods?.places ?? [];
	const podSize = def.pods?.size ?? 0;
	const podMaterial = new MeshBasicMaterial({ vertexColors: true });
	const podRimMaterial = new MeshBasicMaterial({ side: BackSide });
	const podGeometry = new BoxGeometry(podSize, podSize, podSize);
	// Flat shading by face: +x, -x, +y, -y, +z, -z, four corners each.
	const tones = [0.5, 0.5, 1, 0.5, 0.78, 0.78].flatMap((tone) => Array.from({ length: 12 }, () => tone));
	podGeometry.setAttribute('color', new Float32BufferAttribute(tones, 3));
	const healthy = new Color();
	const broken = new Color();
	const pods = new InstancedMesh(podGeometry, podMaterial, places.length);
	const podRims = new InstancedMesh(podGeometry, podRimMaterial, places.length);
	pods.frustumCulled = podRims.frustumCulled = false;

	/** `since` is the time the figure has been running. */
	function heal(since: number) {
		if (!places.length) return;
		const turn = Math.floor(since / EVERY);
		const t = since - turn * EVERY;
		// A different pod each time, not in reading order.
		const victim = (turn * 5 + 2) % places.length;
		for (const [i, place] of places.entries()) {
			const failing = !still && since > 0 && i === victim && t < GONE + BACK;
			let scale = 1;
			let drop = 0;
			if (failing && t > GONE / 2) {
				scale = t < GONE ? 1 - (t - GONE / 2) / (GONE / 2) : (t - GONE) / BACK;
				// The replacement drops in from above.
				if (t >= GONE) drop = (1 - scale) * 40;
			}
			dummy.position.set(place[0], place[1] + drop, place[2]);
			dummy.rotation.set(0, Math.PI / 4, failing && t < GONE ? Math.sin(t * 30) * 0.12 : 0);
			dummy.scale.setScalar(scale);
			dummy.updateMatrix();
			pods.setMatrixAt(i, dummy.matrix);
			dummy.scale.setScalar(scale * 1.1);
			dummy.updateMatrix();
			podRims.setMatrixAt(i, dummy.matrix);
			pods.setColorAt(i, failing && t < GONE ? broken : healthy);
		}
		dummy.rotation.set(0, 0, 0);
		pods.instanceMatrix.needsUpdate = podRims.instanceMatrix.needsUpdate = true;
		if (pods.instanceColor) pods.instanceColor.needsUpdate = true;
	}

	const count = def.packets.length;
	const dotGeometry = def.shape === 'cube' ? new BoxGeometry(6, 6, 6) : new SphereGeometry(2.8, 10, 8);
	const dotMaterial = new MeshBasicMaterial();
	const pulses = new InstancedMesh(dotGeometry, dotMaterial, count);
	pulses.frustumCulled = false;
	const dummy = new Object3D();
	// A slightly larger copy seen from inside gives each packet an ink rim.
	const rimMaterial = new MeshBasicMaterial({ side: BackSide });
	const rims = new InstancedMesh(dotGeometry, rimMaterial, count);
	rims.frustumCulled = false;
	const neurons = def.neurons ?? [];
	const columns = Math.max(0, ...neurons.map((neuron) => neuron.layer)) + 1;
	const fireGeometry = new SphereGeometry(1.03, 24, 16);
	const fireMaterial = new MeshBasicMaterial();
	const fired = new InstancedMesh(fireGeometry, fireMaterial, neurons.length);
	fired.frustumCulled = false;
	/** Light about every other neuron of one column; `word` changes which. */
	function fire(column: number, word: number) {
		for (const [i, neuron] of neurons.entries()) {
			const lit = neuron.layer === column && (i * 7 + word * 3) % 5 < 2;
			dummy.position.set(...neuron.position);
			dummy.scale.setScalar(lit ? neuron.radius : 0);
			dummy.updateMatrix();
			fired.setMatrixAt(i, dummy.matrix);
		}
		fired.instanceMatrix.needsUpdate = true;
	}
	const lampGeometry = new SphereGeometry(2.4, 10, 8);
	const lampMaterial = new MeshBasicMaterial();

	function along(path: Point[], t: number): Point {
		const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1], p[2] - path[i][2]));
		let left = t * lengths.reduce((a, b) => a + b, 0);
		let i = 0;
		while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++];
		const k = lengths[i] ? left / lengths[i] : 0;
		const [a, b] = [path[i], path[i + 1]];
		return [0, 1, 2].map((n) => a[n] + (b[n] - a[n]) * k) as Point;
	}

	let running = $state(false);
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
		if (thin) {
			thin.geometry.instanceCount = Math.floor(thin.count * progress);
			thin.material.opacity = 0.55;
		}
		for (const [i, plate] of plates.entries()) {
			const shift = (i ? -1 : 1) * (1.6 + 6 * hit);
			plate.object.position.set(RIGHT[0] * shift, 0, RIGHT[2] * shift);
			// The blue plate is only there for the hit.
			plate.material.opacity = compiled * (i ? 0.8 * hit : 0.85);
			plate.object.visible = comic && plate.material.opacity > 0.01;
		}
		loose.material.opacity = compiled * 0.7;
		loose.object.visible = comic && compiled > 0;
		const sweep = def.frame.width * (compiled - 0.5);
		for (const material of materials) material.uniforms.uSweep.value = sweep;

		for (const [i, screen] of screens.entries()) {
			const { uniforms } = screen.material;
			uniforms.uSweep.value = sweep;
			// Neighbouring screens change a second apart, not all at once.
			const since = still ? 0 : Math.max(0, pose - RUNNING_AT - i) / HOLD;
			const turn = Math.floor(since);
			const length = screen.textures.length;
			const wiping = turn > 0 && length > 1;
			const wipe = wiping ? Math.min(1, ((since - turn) * HOLD) / WIPE) : 0;
			uniforms.uMap.value = screen.textures[(wiping ? turn - 1 : 0) % length];
			uniforms.uNext.value = screen.textures[turn % length];
			uniforms.uWipe.value = wipe;
			screen.shown = turn % length;
		}

		if (sentence && output) {
			output.material.uniforms.uSweep.value = sweep;
			const writes = sentence.words.length - prompt;
			const since = still ? writes * STEP : Math.max(0, pose - RUNNING_AT) % (writes * STEP + REST);
			const turn = Math.min(writes, Math.floor(since / STEP));
			const drawn = turn < writes ? (since / STEP - turn) / LOOK : 1;
			// The model looks back at earlier words first, then the new one appears.
			const written = compiled === 1 ? prompt + (turn < writes && drawn >= 1 ? turn + 1 : turn) : 0;
			const next = prompt + Math.min(turn, writes - 1);
			const strength = compiled < 1 ? 0 : still ? 1 : Math.min(1, drawn);
			const attention = lookAt(sentence.words, next, strength);
			// The signal crosses the network, column by column, before the word lands.
			if (neurons.length) {
				const wave = compiled === 1 && turn < writes && !still ? Math.floor(drawn * columns) : -1;
				fire(still ? columns - 1 : wave, turn);
				fired.visible = compiled === 1;
			}
			const key = `${written} ${attention.join()}`;
			if (key !== printed) {
				printed = key;
				page = { written, attention };
				print();
			}
		}

		for (const item of labels) {
			item.material.uniforms.uSweep.value = sweep;
		}
		carry(Math.max(0, pose - RUNNING_AT), compiled);
		heal(Math.max(0, pose - RUNNING_AT));
		pods.visible = podRims.visible = compiled === 1;

		// Write `running` but never read it here: the restart effect calls paint, and would loop.
		const live = pose >= RUNNING_AT;
		running = live;
		pulses.visible = live;
		rims.visible = comic && live;
		const lift = def.shape === 'cube' ? 4 : 2;
		for (const [i, packet] of def.packets.entries()) {
			const t = (pose * 0.42 + i / count) % 1;
			const [x, y, z] = along(packet.path, (t * 2) % 1);
			dummy.position.set(x, y + lift, z);
			dummy.scale.setScalar(comic ? 1.25 : 1);
			dummy.updateMatrix();
			pulses.setMatrixAt(i, dummy.matrix);
			dummy.scale.setScalar(def.shape === 'cube' ? 1.55 : 1.8);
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
			time += Math.min(delta, 0.05) * (fast && time < RUNNING_AT ? PACE : 1);
			tilt.x += (pointer.x - tilt.x) * 0.06;
			tilt.y += (pointer.y - tilt.y) * 0.06;
			paint();
		},
		{ running: () => visible && !still },
	);

	$effect(() => {
		void run;
		if (restarted) fast = false;
		restarted = true;
		time = still ? RUNNING_AT + 1 : 0;
		paint();
		invalidate();
	});

	$effect(() => {
		clean.material.linewidth = comic ? 3 : 1.4;
		for (const material of [...materials, ...[...screens, ...labels, ...(output ? [output] : [])].map((item) => item.material)]) {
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
		if (thin) thin.material.color = token('--graphite');
		fireMaterial.color = token('--accent');
		for (const [name, group] of Object.entries(solidsOf)) {
			const dark = name === 'die';
			for (const { uniforms } of group) {
				uniforms.uColor.value = token(dark ? '--ink' : '--card');
				uniforms.uShade.value = token(dark ? '--paper' : '--ink');
				uniforms.uTint.value = token('--accent');
			}
		}
		const colours = { accent: token('--accent'), blue: token('--blue') };
		for (const [i, packet] of def.packets.entries()) pulses.setColorAt(i, colours[packet.colour]);
		if (pulses.instanceColor) pulses.instanceColor.needsUpdate = true;
		lampMaterial.color = colours.accent;
		rimMaterial.color = token('--ink');
		loose.material.color = token('--ink');
		if (crate) crate.material.color = token('--accent');
		healthy.copy(token('--card'));
		broken.copy(token('--accent'));
		podRimMaterial.color = token('--ink');
		// The theme can change while nothing is animating.
		paint();
		plates[0].material.color = token('--accent');
		plates[1].material.color = token('--blue');
		for (const screen of screens) screen.material.uniforms.uEdge.value = colours.accent;
		const css = (name: string) => styles.getPropertyValue(name).trim();
		const [card, ink] = [css('--card'), css('--ink')];
		sheet = { card, ink, accent: css('--accent') };
		const stamp = () => {
			for (const item of labels) item.print(card, ink);
			print();
			invalidate();
		};
		stamp();
		// The web font may land after the first print.
		if (output || labels.length) void document.fonts.load("500 16px 'IBM Plex Mono'").then(stamp);
	});

	onDestroy(() => {
		fired.dispose();
		fireGeometry.dispose();
		fireMaterial.dispose();
		for (const stroke of [...pencil, clean, ...plates, loose, ...(thin ? [thin] : [])]) {
			stroke.geometry.dispose();
			stroke.material.dispose();
		}
		for (const item of [...materials, dotGeometry, dotMaterial, rimMaterial, lampGeometry, lampMaterial]) item.dispose();
		for (const item of labels) {
			item.texture.dispose();
			item.material.dispose();
		}
		pods.dispose();
		podRims.dispose();
		for (const item of [podGeometry, podMaterial, podRimMaterial]) item.dispose();
		crate?.geometry.dispose();
		crate?.material.dispose();
		core?.geometry.dispose();
		pulses.dispose();
		rims.dispose();
		output?.texture.dispose();
		output?.material.dispose();
		for (const screen of screens) {
			screen.material.dispose();
			for (const texture of screen.textures) texture.dispose();
		}
	});

	// Perspective view, backed off far enough to keep the whole board inside the canvas.
	const FOV = 30;
	const distance = $derived.by(() => {
		const half = Math.tan((FOV * Math.PI) / 360);
		return Math.max(def.frame.height / (2 * half), def.frame.width / (2 * half * ($size.width / $size.height || 1)));
	});
	const direction = [0.6, 0.53, 0.6];
	const part = (name: string | (() => string)) => ({
		// Only the nearest part under the pointer answers.
		onpointerover: (event: { stopPropagation: () => void }) => {
			event.stopPropagation();
			onpart(typeof name === 'function' ? name() : name);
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
	<T.Group position.y={-def.centre}>
		{#each def.solids as solid}
			<T.Mesh position={solid.position} rotation.y={solid.yaw ?? 0} material={solidsOf[solid.material][solid.flatFront ? 1 : 0]} {...solid.part ? part(solid.part) : {}}>
				{#if solid.box}
					<T.BoxGeometry args={solid.box} />
				{:else if solid.cylinder}
					<T.CylinderGeometry args={[solid.cylinder[0], solid.cylinder[0], solid.cylinder[1], 48]} />
				{:else if solid.sphere}
					<T.SphereGeometry args={[solid.sphere, 24, 16]} />
				{/if}
			</T.Mesh>
		{/each}

		{#each screens as screen}
			<T.Mesh position={screen.position} rotation.y={screen.yaw} material={screen.material} {...part(() => screen.slides[screen.shown].name)}>
				<T.PlaneGeometry args={screen.size} />
			</T.Mesh>
		{/each}

		{#each labels as item}
			<T.Mesh position={item.position} rotation.y={item.yaw} material={item.material}>
				<T.PlaneGeometry args={item.size} />
			</T.Mesh>
		{/each}

		{#if carrier && core && crate}
			<T.Group oncreate={(ref) => void (load = ref)} visible={false}>
				<T is={core} rotation.y={Math.PI / 4} {...part(carrier.part)} />
				<T is={crate.object} />
			</T.Group>
			{#each carrier.lamps as lamp, i}
				<T.Mesh position={lamp} geometry={lampGeometry} material={lampMaterial} visible={i <= lit} />
			{/each}
		{/if}

		{#if places.length}
			<T is={podRims} />
			<T is={pods} {...part('a pod')} />
		{/if}

		{#if sentence && output}
			<T.Mesh position={sentence.position} rotation.y={sentence.yaw} material={output.material} {...part('the output screen')}>
				<T.PlaneGeometry args={sentence.size} />
			</T.Mesh>
		{/if}

		{#each def.hotspots as spot}
			<T.Mesh position={spot.position} {...part(spot.part)}>
				<T.BoxGeometry args={spot.box} />
				<T.MeshBasicMaterial visible={false} />
			</T.Mesh>
		{/each}

		{#each def.lights as light}
			<T.Mesh position={light} geometry={lampGeometry} material={lampMaterial} visible={running} />
		{/each}

		{#each [...pencil, ...plates, clean, loose] as stroke (stroke.object.uuid)}
			<T is={stroke.object} />
		{/each}
		{#if thin}<T is={thin.object} />{/if}
		{#if neurons.length}<T is={fired} />{/if}
		<T is={rims} />
		<T is={pulses} />
	</T.Group>
</T.Group>
