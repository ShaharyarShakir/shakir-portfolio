<script lang="ts">
	import { about, principles } from '$lib/data/about';
	import { profileData } from '$lib/data/profile';
	import { onMount } from 'svelte';
	import Heading from './Heading.svelte';
	import Polaroid from './Polaroid.svelte';

	// Splitting on a captured group puts the phrases at the odd positions.
	// The heading already says who I am, so the paragraph starts at "a CS student".
	const lead = about.bio.replace(/^I'm [^—]+— a /, 'A ');
	const bio = lead.split(new RegExp(`(${about.underline.join('|')})`));

	// Underlined in the prerendered page; erased only if they can be drawn again.
	let text: HTMLElement;
	let erased = $state(false);

	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		erased = true;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				erased = false;
				observer.disconnect();
			},
			{ threshold: 0.6 },
		);
		observer.observe(text);
		return () => observer.disconnect();
	});

	const spec = [
		['name', about.name],
		['based in', about.location],
		['studying', 'BS Computer Science'],
		['graduating', String(about.graduationYear)],
		['university', about.university],
		['coding since', '2023'],
		['availability', about.availability],
	];
</script>

<section id="about" class="wrap section">
	<Heading id="about" title="Hi, I'm Shaharyar" />
	<div class="layout">
		<Polaroid src={about.photo} name={about.name} caption="that's me" />
		<div>
			<p class="bio" class:erased bind:this={text}>
				{#each bio as part, i}{#if i % 2}<span class="u" style:--i={(i - 1) / 2}>{part}</span>{:else}{part}{/if}{/each}
			</p>
			<aside class="sticky">
				<div class="mono">CURRENTLY</div>
				{#each profileData.currently as item}
					<div class="line">{item.key.toLowerCase()}: {item.val}</div>
				{/each}
			</aside>
		</div>
	</div>
	<div class="spec">
		<div class="mono">SPEC SHEET</div>
		{#each spec as [key, value]}
			<div class="row">
				<span>{key}</span>
				{#if value}<span>{value}</span>{:else}<span><span class="pending">to be added</span></span>{/if}
			</div>
		{/each}
	</div>
	<div class="grid-cards">
		{#each principles as p, i}
			<div class="card">
				<span class="mono">0{i + 1}</span>
				<h3>{p.title}</h3>
				<p class="muted">{p.body}</p>
			</div>
		{/each}
	</div>
</section>

<style>
	.layout {
		display: grid;
		grid-template-columns: minmax(0, 320px) 1fr;
		gap: clamp(32px, 6vw, 80px);
		margin-top: 40px;
		align-items: start;
	}
	.bio {
		font-size: clamp(18px, 1.6vw, 21px);
		line-height: 1.8;
	}
	.u {
		background: linear-gradient(var(--accent), var(--accent)) no-repeat 0 100% / 100% 2px;
		/* Starts as the photo is coming through, one phrase after another. */
		transition: background-size 0.8s calc(1.2s + var(--i) * 0.45s) ease;
	}
	.erased .u {
		background-size: 0% 2px;
		transition: none;
	}
	.sticky {
		background: var(--sticky);
		color: var(--sticky-ink);
		max-width: 440px;
		padding: 20px 24px;
		margin-top: 32px;
		transform: rotate(2deg);
	}
	.sticky .mono {
		color: inherit;
	}
	.line {
		font-family: var(--hand);
		font-size: 28px;
		line-height: 1.25;
	}
	.spec {
		max-width: 640px;
		margin-top: 48px;
	}
	.row {
		display: grid;
		grid-template-columns: 140px 1fr;
		border-bottom: 1px solid var(--grid);
		font-family: var(--mono);
		font-size: 14px;
		line-height: 2.4;
	}
	.row span:first-child {
		color: var(--graphite);
	}
	@media (max-width: 760px) {
		.layout {
			grid-template-columns: 1fr;
		}
	}
</style>
