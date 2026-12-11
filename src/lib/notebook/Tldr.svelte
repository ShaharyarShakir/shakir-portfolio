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
	<div class="timer no-print" aria-hidden="true"></div>
	<div class="top">
		<div>
			<h2>{about.name}</h2>
			<p class="muted">CS student · engineer, from bare metal to the browser</p>
		</div>
		<span class="mono read">60s read</span>
	</div>
	<p class="status"><span class="dot" aria-hidden="true"></span><span><b>Open to {about.availability.toLowerCase()}</b> · {about.location}</span></p>
	<dl>
		<dt>STACK</dt>
		<dd>{#each tools as layer}<div><b>{layer.label}:</b> {layer.tools.slice(0, 4).join(' · ')}</div>{/each}</dd>
		<dt>BUILT</dt>
		<dd>{#each entries.slice(0, 3) as e}<div class="built"><b>{e.title}</b>: {e.description}</div>{/each}</dd>
		<dt>WINS</dt>
		<dd>{#if credentials.length}{credentials.map((c) => c.title).join(' · ')}{:else}<span class="pending">certificates to be added</span>{/if}</dd>
		<dt>EDU</dt>
		<dd>BS Computer Science · graduating {about.graduationYear} · {#if about.university}{about.university}{:else}<span class="pending">university to be added</span>{/if}</dd>
		<dt>LINKS</dt>
		<dd>
			<div><a data-print={contact.email} href="mailto:{contact.email}">{contact.email}</a></div>
			<div><a data-print={contact.github.replace('https://', '')} href={contact.github}>{contact.github.replace('https://', '')}</a></div>
			<div><a data-print={contact.linkedin.replace('https://', '')} href={contact.linkedin}>{contact.linkedin.replace('https://', '')}</a></div>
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
	.timer {
		height: 3px;
		margin: -22px -22px 18px;
		background: var(--accent);
		transform-origin: left;
		animation: drain 60s linear 0.8s both;
	}
	@keyframes drain {
		from {
			transform: scaleX(0);
		}
		to {
			transform: scaleX(1);
		}
	}
	.status {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px;
		padding-block: 12px;
	}
	.dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: #3aa05a;
	}
	:global(.dark) .dot {
		background: #5cc47c;
	}
	@media (prefers-reduced-motion: no-preference) {
		.tldr {
			animation: flip 0.6s cubic-bezier(0.3, 1.1, 0.4, 1);
		}
		@keyframes flip {
			from {
				opacity: 0;
				transform: perspective(1200px) rotateY(70deg);
			}
		}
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
	/* Phones: labels sit above their text, so the text gets the full width. */
	@media screen and (max-width: 600px) {
		.tldr {
			margin: 16px -16px 24px;
			padding: 18px;
		}
		.timer {
			margin: -18px -18px 16px;
		}
		.read {
			white-space: nowrap;
		}
		.top {
			flex-direction: column-reverse;
			align-items: flex-start;
			gap: 6px;
		}
		h2 {
			font-size: 32px;
		}
		.status {
			align-items: baseline;
			flex-wrap: nowrap;
		}
		.dot {
			flex: none;
		}
		dl {
			grid-template-columns: minmax(0, 1fr);
		}
		dt {
			padding-bottom: 0;
			color: var(--accent);
		}
		dd {
			border-top: 0;
			padding-top: 4px;
		}
		.built {
			display: -webkit-box;
			-webkit-box-orient: vertical;
			-webkit-line-clamp: 3;
			line-clamp: 3;
			overflow: hidden;
		}
		.built + .built {
			margin-top: 10px;
		}
		.actions {
			display: grid;
			grid-template-columns: 1fr 1fr;
		}
		.actions .btn {
			padding-inline: 6px;
			text-align: center;
		}
	}
	@media print {
		a[data-print]::after {
			content: ' — ' attr(data-print);
			font-family: var(--mono);
			font-size: 12px;
		}
		.tldr {
			animation: none;
			border: none;
			background: #fff;
			margin: 0;
			max-width: none;
			padding: 0;
		}
	}
</style>
