<script lang="ts">
	import { about } from '$lib/data/about';

	const firstName = about.name.split(' ')[0];
</script>

<!-- Shown on every page load. CSS only, so it always leaves, with or without JavaScript. The page is already behind it.
     The bar is timed to the screen, it does not measure loading. -->
<div class="loader" aria-hidden="true">
	<span class="hand">one sec…</span>
	<div class="selection">
		<span class="name">{firstName}</span>
		<i></i><i></i><i></i><i></i>
	</div>
	<div class="bar"><div class="track"><span></span></div></div>
	<span class="mono">opening notebook <b></b></span>
</div>

<style>
	@property --percent {
		syntax: '<integer>';
		inherits: false;
		initial-value: 100;
	}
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
			background-color: var(--paper);
			background-image:
				linear-gradient(var(--grid) 1px, transparent 1px),
				linear-gradient(90deg, var(--grid) 1px, transparent 1px);
			background-size: 20px 20px;
			/* Ends at INTRO_MS (intro.ts): the page lifts away like a turned sheet. */
			animation: turn 0.4s 1.1s ease-in forwards;
		}
		.selection {
			animation: select 0.3s ease-out both;
		}
		/* One step per segment; both are full just before the sheet turns. */
		.track span {
			animation: fill 0.9s 0.1s steps(20) both;
		}
		b {
			animation: count 0.9s 0.1s steps(20) both;
		}
	}
	.hand {
		color: var(--graphite);
		margin-bottom: 14px;
	}
	.selection {
		position: relative;
		padding: 6px 22px 14px;
		border: 1px solid var(--accent);
	}
	.name {
		font-family: var(--serif);
		font-weight: 500;
		font-size: clamp(48px, 9vw, 84px);
		letter-spacing: -0.02em;
		line-height: 1.1;
		color: var(--ink);
	}
	i {
		position: absolute;
		width: 11px;
		height: 11px;
		background: var(--paper);
		border: 1px solid var(--accent);
	}
	i:nth-of-type(-n + 2) {
		top: -6px;
	}
	i:nth-of-type(n + 3) {
		bottom: -6px;
	}
	i:nth-of-type(odd) {
		left: -6px;
	}
	i:nth-of-type(even) {
		right: -6px;
	}
	.bar {
		--gap: 3px;
		width: min(334px, 80vw);
		margin: 50px 0 22px;
		padding: 5px;
		background: var(--paper);
		border: 1px solid var(--ink);
		border-radius: 4px;
		box-shadow: 4px 4px 0 var(--ink);
	}
	/* Twenty segments: empty ones behind, filled ones uncovered over them. */
	.track {
		display: block;
		height: 20px;
		background: repeating-linear-gradient(
			90deg,
			var(--grid) 0 calc((100% + var(--gap)) / 20 - var(--gap)),
			transparent 0 calc((100% + var(--gap)) / 20)
		);
	}
	.track span {
		display: block;
		height: 100%;
		background: repeating-linear-gradient(
			90deg,
			var(--accent) 0 calc((100% + var(--gap)) / 20 - var(--gap)),
			transparent 0 calc((100% + var(--gap)) / 20)
		);
	}
	.mono {
		color: var(--graphite);
		text-transform: uppercase;
		letter-spacing: 0.1em;
	}
	b {
		display: inline-block;
		min-width: 5ch;
		color: var(--ink);
		text-align: right;
		counter-reset: percent var(--percent);
	}
	b::after {
		content: counter(percent) '%';
	}
	@keyframes select {
		from {
			opacity: 0;
			transform: scale(1.12);
		}
	}
	@keyframes fill {
		from {
			clip-path: inset(0 100% 0 0);
		}
		to {
			clip-path: inset(0 0 0 0);
		}
	}
	@keyframes count {
		from {
			--percent: 0;
		}
		to {
			--percent: 100;
		}
	}
	@keyframes turn {
		to {
			transform: translateY(-100%);
			visibility: hidden;
		}
	}
</style>
