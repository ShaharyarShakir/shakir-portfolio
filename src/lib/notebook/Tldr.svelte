<script lang="ts">
	import { about } from '$lib/data/about';
	import { contact } from '$lib/data/contact';
	import { credentials } from '$lib/data/credentials';
	import { stack } from '$lib/data/stack';
	import { entries } from './content';

	const tools = ['full-stack', 'web', 'mobile', 'ai', 'mlops', 'devops'].map((id) => stack.find((l) => l.id === id)!);
	let message = $state('');

	async function copy(text: string, done: string) {
		try {
			await navigator.clipboard.writeText(text);
			message = done;
		} catch {
			message = text;
		}
	}
</script>

<section class="tldr card" aria-label="One-card summary">
	<div class="top">
		<div>
			<h2>{about.name}</h2>
			<p class="muted">CS student · DevOps, MLOps &amp; full-stack</p>
		</div>
		<span class="mono">60s read</span>
	</div>
	<p class="py-3"><b>Open to {about.availability.toLowerCase()}</b> · {about.location}</p>
	<dl>
		<dt>STACK</dt>
		<dd>{#each tools as layer}<div><b>{layer.label}:</b> {layer.tools.slice(0, 4).join(' · ')}</div>{/each}</dd>
		<dt>BUILT</dt>
		<dd>{#each entries.slice(0, 3) as e}<div><b>{e.title}</b>: {e.description}</div>{/each}</dd>
		<dt>WINS</dt>
		<dd>{#if credentials.length}{credentials.map((c) => c.title).join(' · ')}{:else}<span class="pending">certificates to be added</span>{/if}</dd>
		<dt>EDU</dt>
		<dd>BS Computer Science · graduating {about.graduationYear} · {#if about.university}{about.university}{:else}<span class="pending">university to be added</span>{/if}</dd>
		<dt>LINKS</dt>
		<dd>
			<div><a href="mailto:{contact.email}">{contact.email}</a></div>
			<div><a href={contact.github}>{contact.github.replace('https://', '')}</a></div>
			<div><a href={contact.linkedin}>{contact.linkedin.replace('https://', '')}</a></div>
		</dd>
	</dl>
	<div class="actions no-print">
		<button class="btn primary" onclick={() => copy(contact.email, 'email copied')}>copy email</button>
		{#if about.resume}
			<a class="btn" href={about.resume} download>resume.pdf ↓</a>
		{:else}
			<button class="btn" disabled>resume.pdf (coming)</button>
		{/if}
		<button class="btn" onclick={() => print()}>print / save PDF</button>
		<button class="btn" onclick={() => copy(location.href, 'link copied')}>copy this link</button>
	</div>
	<p class="mono mt-2" aria-live="polite">{message}</p>
</section>

<style>
	.tldr {
		max-width: 760px;
		margin: 32px auto;
	}
	.top {
		display: flex;
		justify-content: space-between;
		align-items: end;
		border-bottom: 2px solid var(--accent);
		padding-bottom: 12px;
	}
	dl {
		display: grid;
		grid-template-columns: 90px 1fr;
		line-height: 1.6;
		font-size: 15px;
	}
	dt,
	dd {
		border-top: 1px solid var(--grid);
		padding: 10px 0;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	dt {
		font-family: var(--mono);
		font-size: 12px;
		color: var(--graphite);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 18px;
	}
	@media print {
		.tldr {
			border: none;
			background: #fff;
			margin: 0;
			max-width: none;
			padding: 0;
		}
	}
</style>
