<script lang="ts">
	import { sections } from './content';
	import { run } from './commands';
	import { site } from './site.svelte';

	const actions = [
		...sections.map((s) => ({ label: `go to ${s.label.toLowerCase()}`, command: `goto ${s.id}` })),
		{ label: 'theme light', command: 'theme light' },
		{ label: 'theme dark', command: 'theme dark' },
		{ label: 'theme auto', command: 'theme auto' },
		{ label: 'recruiter mode', command: 'tldr' },
	];
	let query = $state('');
	let dialog: HTMLDialogElement;
	const shown = $derived(actions.filter((a) => a.label.includes(query.toLowerCase())));

	$effect(() => {
		if (site.palette && !dialog.open) {
			query = '';
			dialog.showModal();
		} else if (!site.palette && dialog.open) dialog.close();
	});

	function choose(command: string) {
		site.palette = false;
		if (command !== 'tldr' && site.tldr) site.setTldr(false);
		run(command);
	}
</script>

<dialog bind:this={dialog} onclose={() => (site.palette = false)} aria-label="Command palette">
	<form onsubmit={(e) => { e.preventDefault(); if (shown[0]) choose(shown[0].command); }}>
		<input bind:value={query} placeholder="type to filter…" aria-label="Filter commands" />
	</form>
	<ul>
		{#each shown as action}
			<li><button type="button" onclick={() => choose(action.command)}>{action.label}</button></li>
		{/each}
	</ul>
</dialog>

<style>
	dialog {
		margin: 12vh auto auto;
		width: min(520px, 92vw);
		background: var(--card);
		color: var(--ink);
		border: 1px solid var(--graphite);
		border-radius: 4px;
		font-family: var(--mono);
		font-size: 14px;
	}
	dialog::backdrop {
		background: rgb(0 0 0 / 0.4);
	}
	input {
		width: 100%;
		background: transparent;
		padding: 14px;
		border-bottom: 1px dashed var(--graphite);
	}
	ul {
		max-height: 50vh;
		overflow-y: auto;
	}
	li button {
		width: 100%;
		text-align: left;
		padding: 8px 14px;
		cursor: pointer;
	}
	li button:hover,
	li button:focus-visible {
		color: var(--accent);
	}
</style>
