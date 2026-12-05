<script lang="ts">
	import { onMount } from 'svelte';
	import { introLeft } from './intro';

	let { src, name, caption }: { src: string; name: string; caption: string } = $props();

	// `plain` is the prerendered photo, and all there is with reduced motion or no JavaScript.
	let phase = $state<'plain' | 'waiting' | 'raw' | 'developing' | 'developed'>('plain');
	let card: HTMLButtonElement;
	let timers: ReturnType<typeof setTimeout>[] = [];

	function stop() {
		timers.forEach(clearTimeout);
		timers = [];
	}

	function develop() {
		stop();
		phase = 'raw';
		timers = [
			// Long enough for the dark state to be painted before it starts to clear.
			setTimeout(() => (phase = 'developing'), 60),
			setTimeout(() => (phase = 'developed'), 3600),
		];
	}

	function shake() {
		if (phase === 'plain') return;
		card.animate(
			[
				{ transform: 'rotate(-4deg)' },
				{ transform: 'rotate(-10deg) translateX(-8px)' },
				{ transform: 'rotate(2deg) translateX(8px)' },
				{ transform: 'rotate(-4deg)' },
			],
			{ duration: 500, easing: 'ease' },
		);
		develop();
	}

	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		phase = 'waiting';
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				observer.disconnect();
				timers = [setTimeout(develop, introLeft())];
			},
			{ threshold: 0.3 },
		);
		observer.observe(card);
		return () => {
			observer.disconnect();
			stop();
		};
	});
</script>

<figure class={phase}>
	<button type="button" bind:this={card} onclick={shake} aria-label="Photo of {name}. Develop it again.">
		<span class="tape left"></span>
		<span class="tape right"></span>
		<span class="photo">
			<img {src} alt="" width="420" height="540" />
			<span class="chemical"></span>
		</span>
		<span class="caption">{caption}</span>
	</button>
	{#if phase !== 'plain'}
		<p class="hand" aria-hidden="true">{phase === 'developed' ? 'click to shake it again' : 'developing… click to shake it'}</p>
	{/if}
</figure>

<style>
	figure {
		width: 100%;
		max-width: 320px;
		justify-self: center;
		text-align: center;
	}
	button {
		position: relative;
		display: block;
		width: 100%;
		padding: 16px 16px 12px;
		background: var(--polaroid);
		border: 1px solid var(--grid);
		cursor: pointer;
		transform: rotate(-4deg);
		transition:
			transform 0.7s cubic-bezier(0.3, 1.4, 0.5, 1),
			opacity 0.4s;
	}
	button:hover {
		transform: rotate(-1deg) translateY(-4px);
	}
	.tape {
		position: absolute;
		z-index: 1;
		top: -12px;
		width: 96px;
		height: 28px;
		background: var(--tape);
	}
	.left {
		left: -20px;
		transform: rotate(-28deg);
	}
	.right {
		right: -20px;
		transform: rotate(28deg);
	}
	.photo {
		position: relative;
		display: block;
		overflow: hidden;
	}
	img {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 1;
		object-fit: cover;
		object-position: top;
		background: var(--card);
		transition: filter 3.5s ease;
	}
	.chemical {
		position: absolute;
		inset: 0;
		background: #2a2418;
		opacity: 0;
		pointer-events: none;
		transition: opacity 3.5s ease;
	}
	.caption {
		display: block;
		margin-top: 8px;
		font-family: var(--hand);
		font-size: 30px;
		/* The polaroid stays light in both themes. */
		color: #1c1b19;
	}
	p {
		margin-top: 18px;
	}
	.waiting button {
		opacity: 0;
		transform: rotate(-4deg) translateY(-40px);
		transition: none;
	}
	.waiting img,
	.raw img {
		filter: brightness(0.15) sepia(1) contrast(0.6);
		transition: none;
	}
	.waiting .chemical,
	.raw .chemical {
		opacity: 0.9;
		transition: none;
	}
	@media (prefers-reduced-motion: reduce) {
		button {
			transition: none;
		}
	}
	@media print {
		button {
			opacity: 1;
		}
		img {
			filter: none;
		}
		.chemical,
		p {
			display: none;
		}
	}
</style>
