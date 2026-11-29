<script lang="ts">
	import { about } from '$lib/data/about';
</script>

<!-- First visit only. CSS only, so it always leaves, with or without JavaScript. The page is already behind it. -->
<div class="loader" aria-hidden="true">
	<svg viewBox="0 0 120 120">
		<circle cx="60" cy="60" r="46" pathLength="1" />
		<text x="60" y="73">{about.initials}</text>
		<path d="M22 112 C 46 105, 78 108, 100 104" pathLength="1" />
	</svg>
	<span class="mono">opening the notebook…</span>
</div>

<style>
	.loader {
		display: none;
	}
	@media screen and (prefers-reduced-motion: no-preference) {
		.loader {
			position: fixed;
			inset: 0;
			z-index: 100;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			gap: 12px;
			background-color: var(--paper);
			background-image:
				linear-gradient(var(--grid) 1px, transparent 1px),
				linear-gradient(90deg, var(--grid) 1px, transparent 1px);
			background-size: 20px 20px;
			/* Ends at INTRO_MS (intro.ts): the page lifts away like a turned sheet. */
			animation: turn 0.4s 1.1s ease-in forwards;
		}
		circle,
		path {
			stroke-dasharray: 1;
			animation: draw 0.8s ease-in-out both;
		}
		path {
			animation-delay: 0.6s;
			animation-duration: 0.4s;
		}
		text {
			animation: ink 0.4s 0.5s both;
		}
	}
	svg {
		width: 120px;
		fill: none;
		stroke: var(--accent);
		stroke-width: 2.5;
	}
	text {
		fill: var(--ink);
		stroke: none;
		font-family: var(--serif);
		font-size: 38px;
		text-anchor: middle;
	}
	.mono {
		color: var(--graphite);
	}
	:global(html.returning) .loader {
		display: none;
	}
	@keyframes draw {
		from {
			stroke-dashoffset: 1;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes ink {
		from {
			opacity: 0;
		}
	}
	@keyframes turn {
		to {
			transform: translateY(-100%);
			visibility: hidden;
		}
	}
</style>
