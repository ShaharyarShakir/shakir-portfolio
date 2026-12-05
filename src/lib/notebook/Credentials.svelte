<script lang="ts">
	import { about } from '$lib/data/about';
	import { credentials } from '$lib/data/credentials';
	import type { Credential } from '$lib/types/notebook';
	import Heading from './Heading.svelte';

	// A kind with nothing in it keeps an empty slot. An empty slot claims no achievement.
	const slots: { kind: Credential['kind']; data?: Credential }[] = (['certification', 'win', 'talk'] as const).flatMap((kind) => {
		const found = credentials.filter((c) => c.kind === kind);
		return found.length ? found.map((data) => ({ kind, data })) : [{ kind }];
	});
	let selected = $state(0);
	const current = $derived(slots[selected]);
</script>

<section id="credentials" class="wrap section">
	<Heading id="credentials" note="hackathons, certs and small wins" />
	<div class="layout">
		<div class="stamps">
			{#each slots as slot, i}
				<button class="seal" class:cert={slot.kind === 'certification'} class:empty={!slot.data} aria-pressed={selected === i} onclick={() => (selected = i)}>
					<span>{slot.kind}</span>
					<b>{slot.data?.title ?? 'to be added'}</b>
				</button>
			{/each}
		</div>
		<div class="card certificate" aria-live="polite">
			<span class="mono">CERTIFICATE OF ACHIEVEMENT</span>
			<p class="muted">awarded to</p>
			<h3>{about.name}</h3>
			<dl>
				<dt>title</dt><dd>{current.data?.title ?? '—'}</dd>
				<dt>issuer</dt><dd>{current.data?.issuer ?? '—'}</dd>
				<dt>date</dt><dd>{current.data?.date ?? '—'}</dd>
				<dt>what I learned</dt><dd>{#if current.data && !current.data.learned}<span class="pending">to be added</span>{:else}{current.data?.learned ?? '—'}{/if}</dd>
				<dt>verify</dt>
				<dd>{#if current.data?.link}<a href={current.data.link} target="_blank" rel="noopener">verify credential ↗</a>{:else}—{/if}</dd>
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
	.seal.empty {
		border-style: dashed;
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
