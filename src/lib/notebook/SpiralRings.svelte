<script lang="ts">
	import { onMount } from 'svelte';
	import { theme } from './theme.svelte';

	/**
	 * Real metal rings, drawn once in WebGL on a small canvas laid over the spine.
	 * Each ring is a torus tilted towards the viewer, centred `x` px from the canvas centre,
	 * at the height of each punched hole. Without WebGL a plain ellipse stands in.
	 */
	let { count, width, height, x = 0, radius = 24, tube = 1.5, first = 22, pitch = 28 }: {
		count: number;
		width: number;
		height: number;
		x?: number;
		radius?: number;
		tube?: number;
		/** Height of the first hole from the top, and the gap between holes. */
		first?: number;
		pitch?: number;
	} = $props();

	let canvas: HTMLCanvasElement;
	let ready = $state(false);
	let recolor: (() => void) | undefined;

	onMount(() => {
		let dispose: (() => void) | undefined;
		let gone = false;

		(async () => {
			const THREE = await import('three');
			const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js');
			if (gone) return;

			let renderer: InstanceType<typeof THREE.WebGLRenderer>;
			try {
				renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
			} catch {
				return;
			}
			renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
			renderer.setSize(width, height, false);

			const scene = new THREE.Scene();
			const pmrem = new THREE.PMREMGenerator(renderer);
			scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
			const sun = new THREE.DirectionalLight(0xffffff, 1.4);
			sun.position.set(-60, 90, 120);
			scene.add(sun);

			const camera = new THREE.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, -200, 200);
			camera.position.z = 100;

			const material = new THREE.MeshStandardMaterial({ metalness: 0.9, roughness: 0.28 });
			const geometry = new THREE.TorusGeometry(radius, tube, 12, 64);
			const shadowMaterial = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18 });
			for (let i = 0; i < count; i++) {
				const y = height / 2 - (first + pitch * i);
				// Tipped back so the whole loop shows, and slanted like a real coil's pitch.
				const slant = new THREE.Group();
				slant.position.set(x, y, 0);
				slant.rotation.z = 0.24;
				const ring = new THREE.Mesh(geometry, material);
				ring.rotation.x = 1.0;
				slant.add(ring);
				const shade = new THREE.Mesh(geometry, shadowMaterial);
				shade.rotation.x = 1.0;
				shade.position.set(1.5, -3, -20);
				slant.add(shade);
				scene.add(slant);
			}

			recolor = () => {
				const css = getComputedStyle(document.documentElement);
				material.color.set(css.getPropertyValue('--graphite').trim() || '#5b5850');
				renderer.render(scene, camera);
			};
			recolor();
			ready = true;

			dispose = () => {
				geometry.dispose();
				material.dispose();
				shadowMaterial.dispose();
				pmrem.dispose();
				renderer.dispose();
			};
		})();

		return () => {
			gone = true;
			recolor = undefined;
			dispose?.();
		};
	});

	// Re-tint when the theme flips.
	$effect(() => {
		const dark = theme.dark;
		queueMicrotask(() => dark !== undefined && recolor?.());
	});
</script>

<div class="rings" aria-hidden="true" style:width="{width}px" style:height="{height}px">
	<canvas bind:this={canvas} class:ready style:width="{width}px" style:height="{height}px"></canvas>
	{#if !ready}
		{#each { length: count } as _, i}
			<i style:top="{first + pitch * i - 8}px" style:left="{width / 2 + x - radius}px" style:width="{radius * 2}px"></i>
		{/each}
	{/if}
</div>

<style>
	.rings {
		position: relative;
		pointer-events: none;
	}
	canvas {
		display: block;
		opacity: 0;
	}
	canvas.ready {
		opacity: 1;
	}
	i {
		position: absolute;
		height: 16px;
		border: 2px solid var(--graphite);
		border-radius: 50%;
	}
</style>
