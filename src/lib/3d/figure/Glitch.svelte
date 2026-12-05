<script lang="ts">
	/**
	 * Draws the scene, and in comic style tears it now and then: for a moment the
	 * picture splits at its edges and a couple of strips slip sideways. Only the
	 * position moves, nothing flashes. It must sit inside a Threlte canvas.
	 */
	import { useTask, useThrelte } from '@threlte/core';
	import { onDestroy } from 'svelte';
	import { PerspectiveCamera } from 'three';

	let { active }: { active: boolean } = $props();

	/** A new tear 12 times a second, like the rest of the comic style. */
	const POSE = 1 / 12;
	const POSES = 4;
	/** Seconds of calm between bursts: at least this, plus up to `SPREAD` more. */
	const CALM = 3;
	const SPREAD = 4;

	const { renderer, scene, camera, size, autoRender, renderStage, invalidate } = useThrelte();

	let wait = 0;
	/** Seconds into the burst, or -1 between bursts. */
	let age = -1;
	/** The strips that slip: top and height as shares of the canvas, and the slip in pixels. */
	let strips: { top: number; tall: number; shift: number }[] = [];

	/** The colours are the page's own tokens, so both themes work. */
	function split(reach: number) {
		renderer.domElement.style.filter = reach
			? `drop-shadow(${reach}px 0 0 var(--accent)) drop-shadow(${-reach}px 0 0 var(--blue))`
			: '';
	}

	function tear() {
		const some = () => Math.random();
		// One strip in the upper half and one in the lower, so they never overlap.
		strips = [0, 0.5].map((half) => ({
			top: half + some() * 0.35,
			tall: 0.03 + some() * 0.12,
			shift: Math.round((some() < 0.5 ? -1 : 1) * (8 + some() * 14)),
		}));
		split(some() < 0.5 ? 4 : -4);
	}

	function settle() {
		age = -1;
		strips = [];
		split(0);
	}

	useTask(
		(delta) => {
			if (age < 0) {
				if ((wait -= delta) > 0) return;
				age = 0;
				tear();
				return;
			}
			// By the clock, so a slow machine does not get a longer burst.
			const pose = Math.floor(age / POSE);
			age += delta;
			if (age >= POSE * POSES) {
				settle();
				wait = CALM + Math.random() * SPREAD;
			} else if (Math.floor(age / POSE) !== pose) tear();
		},
		{ running: () => active, autoInvalidate: false },
	);

	// Switching to comic style, or coming into view, tears once soon after.
	$effect(() => {
		if (active) wait = 0.6;
		else settle();
		invalidate();
	});

	$effect(() => {
		const before = autoRender.current;
		autoRender.set(false);
		return () => autoRender.set(before);
	});

	useTask(
		() => {
			const view = camera.current;
			renderer.render(scene, view);
			if (!strips.length || !(view instanceof PerspectiveCamera)) return;
			// Only the slipped strips are drawn a second time, over the whole picture.
			const { width, height } = size.current;
			renderer.setScissorTest(true);
			for (const { top, tall, shift } of strips) {
				const rows = Math.round(tall * height);
				// Scissor boxes are measured from the bottom of the canvas.
				renderer.setScissor(0, height - Math.round(top * height) - rows, width, rows);
				view.setViewOffset(width, height, shift, 0, width, height);
				renderer.render(scene, view);
			}
			view.clearViewOffset();
			renderer.setScissorTest(false);
		},
		{ stage: renderStage, autoInvalidate: false },
	);

	onDestroy(settle);
</script>
