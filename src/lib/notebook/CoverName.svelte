<script module lang="ts">
	// Coming back to the home page inside the site never waits for the loading screen.
	let seen = false;
</script>

<script lang="ts">
	import { browser } from '$app/environment';
	import { onMount } from 'svelte';

	// Otherwise --intro comes from app.css.
	const again = seen;
	onMount(() => void (seen = true));

	let { name, initials }: { name: string; initials: string } = $props();
	const words = $derived(name.split(' '));
</script>

<!-- Pencil outline, then ink, then the underline, then the stamp. CSS only. -->
<div class="name" style:--intro={browser && again ? '0ms' : null}>
	<h1 aria-label={name}>
		{#each words as word, i}
			<span class="word" style="--i:{i}" aria-hidden="true">
				<span class="pencil">{word}</span>
				<span class="ink">{word}</span>
			</span>
		{/each}
	</h1>
	<svg class="swoosh" viewBox="0 0 400 34" preserveAspectRatio="none" aria-hidden="true">
		<path d="M4 22 C 90 8, 230 6, 396 14 C 300 16, 190 22, 120 31" pathLength="1" />
	</svg>
	<span class="monogram" aria-hidden="true">{initials}</span>
</div>

<style>
	.name {
		position: relative;
		width: max-content;
		max-width: 100%;
		margin: 16px 0 24px;
	}
	h1 {
		font-size: clamp(60px, 10vw, 150px);
		line-height: 0.92;
		letter-spacing: -0.035em;
	}
	.word {
		display: grid;
		width: max-content;
	}
	.word > span {
		grid-area: 1 / 1;
	}
	.pencil {
		color: transparent;
		-webkit-text-stroke: 1px var(--graphite);
		opacity: 0;
	}
	.swoosh {
		display: block;
		width: 92%;
		height: clamp(18px, 2.4vw, 34px);
		fill: none;
		stroke: var(--accent);
		stroke-width: 3;
		stroke-linecap: round;
	}
	.swoosh path {
		vector-effect: non-scaling-stroke;
	}
	.monogram {
		position: absolute;
		right: -0.4em;
		bottom: -8px;
		display: grid;
		place-items: center;
		width: 2.4em;
		aspect-ratio: 1;
		border: 3px double var(--accent);
		border-radius: 50%;
		color: var(--accent);
		font-family: var(--serif);
		font-size: clamp(20px, 2.4vw, 34px);
		transform: rotate(-9deg);
	}

	@media (prefers-reduced-motion: no-preference) {
		.pencil {
			animation:
				write 0.9s calc(var(--intro) + var(--i) * 0.6s) linear both,
				appear 0.01s calc(var(--intro) + var(--i) * 0.6s) forwards,
				fade 0.6s calc(var(--intro) + 2.5s) forwards;
		}
		.ink {
			animation: write 0.8s calc(var(--intro) + var(--i) * 0.5s + 1.4s) ease-in-out both;
		}
		.swoosh path {
			stroke-dasharray: 1;
			animation: draw 0.6s calc(var(--intro) + 2.7s) ease-out both;
		}
		.monogram {
			animation: thump 0.3s calc(var(--intro) + 3.4s) cubic-bezier(0.3, 1.6, 0.6, 1) both;
		}
	}

	/* The negative insets leave room for descenders. */
	@keyframes write {
		from {
			clip-path: inset(-25% 100% -25% -5%);
		}
		to {
			clip-path: inset(-25% -5% -25% -5%);
		}
	}
	@keyframes appear {
		to {
			opacity: 1;
		}
	}
	@keyframes fade {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}
	@keyframes draw {
		from {
			stroke-dashoffset: 1;
			visibility: hidden;
		}
		1% {
			visibility: visible;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes thump {
		from {
			opacity: 0;
			transform: rotate(-9deg) scale(1.8);
		}
		to {
			opacity: 1;
			transform: rotate(-9deg) scale(1);
		}
	}
</style>
