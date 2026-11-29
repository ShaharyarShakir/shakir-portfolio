<script lang="ts">
	import { about, principles } from '$lib/data/about';
	import { profileData } from '$lib/data/profile';
	import Heading from './Heading.svelte';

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
		<figure class="polaroid">
			<img src={about.photo} alt={about.name} width="420" height="540" />
			<figcaption>that's me</figcaption>
		</figure>
		<div>
			<p class="bio">{about.bio}</p>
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
	.polaroid {
		background: #fbfaf6;
		border: 1px solid var(--grid);
		padding: 14px 14px 12px;
		transform: rotate(-3deg);
		text-align: center;
	}
	.polaroid img {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 1;
		object-fit: cover;
		object-position: top;
		background: #ebe6da;
	}
	:global(.dark) .polaroid img {
		background: #201e16;
	}
	figcaption {
		font-family: var(--hand);
		font-size: 30px;
		color: #1c1b19;
		margin-top: 8px;
	}
	.bio {
		font-size: clamp(18px, 1.6vw, 21px);
		line-height: 1.8;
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
		.polaroid {
			max-width: 300px;
			justify-self: center;
		}
	}
</style>
