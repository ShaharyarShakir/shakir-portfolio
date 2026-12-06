<script lang="ts">
	import { onMount } from 'svelte';
	import { about } from '$lib/data/about';
	import { socialsData } from '$lib/data/socials';
	import { sendContactMessage } from '$lib/services/contactService';
	import Heading from './Heading.svelte';

	let form = $state({ message: '', name: '', email: '' });
	let trap = $state('');
	let errors = $state<{ message?: string; name?: string; email?: string; send?: string }>({});
	let status = $state<'idle' | 'sending' | 'sent'>('idle');
	let loaded = $state(false);
	let lastSent = 0;

	// Keep the draft so a failed send or a reload never loses it.
	onMount(() => {
		try {
			Object.assign(form, JSON.parse(localStorage.getItem('letter') ?? '{}'));
		} catch {
			// A broken draft is not worth keeping.
		}
		loaded = true;
	});
	$effect(() => {
		const draft = JSON.stringify(form);
		if (loaded) localStorage.setItem('letter', draft);
	});

	async function send(e: SubmitEvent) {
		e.preventDefault();
		errors = {};
		if (!form.message.trim()) errors.message = 'write a few words first';
		if (!form.name.trim()) errors.name = 'sign your name';
		if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'that email looks off';
		if (Object.keys(errors).length || trap) return;
		if (Date.now() - lastSent < 30_000) {
			errors.send = 'one letter every 30 seconds, please';
			return;
		}
		status = 'sending';
		const result = await sendContactMessage({ ...form, website: trap });
		if (result.success) {
			lastSent = Date.now();
			status = 'sent';
			form = { message: '', name: '', email: '' };
		} else {
			status = 'idle';
			errors.send = `${result.error} Your letter is still here, so you can retry.`;
		}
	}
</script>

<section id="contact" class="wrap section">
	<Heading id="contact" />
	{#if status === 'sent'}
		<div class="card letter" role="status">
			<h3>Letter delivered.</h3>
			<p class="muted">Thanks for writing.</p>
			<button class="btn mt-4" onclick={() => (status = 'idle')}>Write another</button>
		</div>
	{:else}
		<form class="card letter" novalidate onsubmit={send}>
			<p class="hand dear">Dear Shaharyar,</p>
			<label class="trap">Leave this empty <input bind:value={trap} tabindex="-1" autocomplete="off" /></label>
			<textarea bind:value={form.message} oninput={() => delete errors.message} rows="5" aria-label="Your message" placeholder="I'd love to talk about…"></textarea>
			<p class="error">{errors.message}</p>
			<p class="hand dear">Best,</p>
			<input bind:value={form.name} oninput={() => delete errors.name} aria-label="Your name" placeholder="your name" autocomplete="name" />
			<p class="error">{errors.name}</p>
			<input bind:value={form.email} oninput={() => delete errors.email} type="email" aria-label="Your email" placeholder="you@email.com" autocomplete="email" />
			<p class="error">{errors.email}</p>
			<p class="error" aria-live="polite">{errors.send}</p>
			<button class="btn primary" disabled={status === 'sending'}>{status === 'sending' ? 'sending…' : 'Sign and send →'}</button>
		</form>
	{/if}
	<p class="mono mt-8">or reach me directly</p>
	<p class="postcards">
		{#each socialsData as s}<a class="btn" href={s.href} target="_blank" rel="noopener">{s.label.toLowerCase()} ↗</a>{/each}
		{#if about.resume}<a class="btn" href={about.resume}>resume ↓</a>{:else}<button class="btn" disabled>resume (coming)</button>{/if}
	</p>
</section>

<style>
	.letter {
		max-width: 680px;
		margin-top: 28px;
		padding: clamp(22px, 4vw, 40px);
	}
	.dear {
		color: var(--ink);
		font-size: 36px;
	}
	textarea,
	input {
		width: 100%;
		background: transparent;
		border-bottom: 1px dashed var(--graphite);
		font-family: var(--hand);
		font-size: 28px;
		padding: 4px 2px;
	}
	.trap {
		position: absolute;
		left: -9999px;
	}
	.error {
		min-height: 20px;
		font-family: var(--mono);
		font-size: 13px;
		color: var(--accent);
	}
	.postcards {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 10px;
	}
</style>
