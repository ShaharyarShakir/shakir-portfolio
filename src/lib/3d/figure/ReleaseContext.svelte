<script lang="ts">
	import { useThrelte } from '@threlte/core';
	import { onDestroy } from 'svelte';
	import type { WebGLRenderer } from 'three';

	const { renderer } = useThrelte();

	// Hand the WebGL context back with the canvas, not when it is garbage collected.
	onDestroy(() => (renderer as WebGLRenderer).forceContextLoss());
</script>
