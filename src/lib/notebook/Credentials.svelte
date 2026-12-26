<script lang="ts">
	import { about } from '$lib/data/about';
	import { credentials } from '$lib/data/credentials';
	import Heading from './Heading.svelte';

	let selected = $state(0);
	const current = $derived(credentials[selected]);
</script>

<section id="credentials" class="wrap section">
	<Heading id="credentials" note="certificates you can verify" />
	<div class="layout">
		<div class="stamps">
			{#each credentials as credential, i}
				<button class="seal" class:cert={credential.kind === 'certification'} aria-pressed={selected === i} onclick={() => (selected = i)}>
					<span>{credential.kind}</span>
					<b>{credential.title}</b>
				</button>
			{/each}
		</div>
		<div class="card certificate" aria-live="polite">
			<span class="mono">CERTIFICATE OF ACHIEVEMENT</span>
			<p class="muted">awarded to</p>
			<h3>{about.name}</h3>
			<dl>
				<dt>title</dt><dd>{current.title}</dd>
				<dt>issuer</dt><dd>{current.issuer}</dd>
				<dt>date</dt><dd>{current.date}</dd>
				{#if current.learned}<dt>what I learned</dt><dd>{current.learned}</dd>{/if}
				<dt>verify</dt>
				<dd><a href={current.link} target="_blank" rel="noopener">verify credential ↗</a></dd>
			</dl>
		</div>
	</div>
</section>

<style>
	.layout {
		display: grid;
		grid-template-columns: 1fr minmax(0, 440px);
		gap: 40px;
		margin-top: 32px;
		align-items: start;
	}
	.stamps {
		display: flex;
		flex-wrap: wrap;
		gap: 24px;
	}
	.seal {
		width: 150px;
		aspect-ratio: 1;
		border-radius: 50%;
		border: 2.5px double var(--accent);
		color: var(--accent);
		font-family: var(--mono);
		font-size: 12px;
		text-transform: uppercase;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		gap: 6px;
		padding: 12px;
		cursor: pointer;
		transform: rotate(-7deg);
	}
	.seal.cert {
		color: var(--blue);
		border-color: var(--blue);
		transform: rotate(5deg);
	}
	.seal[aria-pressed='true'] {
		background: var(--card);
	}
	.certificate {
		text-align: center;
	}
	dl {
		display: grid;
		grid-template-columns: 130px 1fr;
		gap: 8px;
		text-align: left;
		margin-top: 20px;
		font-size: 14px;
	}
	dt {
		font-family: var(--mono);
		color: var(--graphite);
	}
	@media (max-width: 860px) {
		.layout {
			grid-template-columns: 1fr;
		}
	}
</style>
