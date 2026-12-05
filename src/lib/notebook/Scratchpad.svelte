<script lang="ts">
	import { tick } from 'svelte';
	import { commandNames, run } from './commands';
	import Heading from './Heading.svelte';

	const chips = ['help', 'ask what did you build with docker?', 'stack', 'projects', 'theme dark'];
	let lines = $state<{ command?: string; output: string }[]>([{ output: "type 'help' or tap a suggestion below" }]);
	let value = $state('');
	let history: string[] = [];
	let cursor = 0;
	let out: HTMLDivElement;

	async function submit(command: string) {
		if (!command.trim()) return;
		history.push(command);
		cursor = history.length;
		value = '';
		if (command.trim() === 'clear') lines = [];
		else lines.push({ command, output: run(command) });
		await tick();
		out.scrollTop = out.scrollHeight;
	}

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Enter') submit(value);
		else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
			e.preventDefault();
			cursor = Math.max(0, Math.min(history.length, cursor + (e.key === 'ArrowUp' ? -1 : 1)));
			value = history[cursor] ?? '';
		} else if (e.key === 'Tab' && value && !value.includes(' ')) {
			// Only take Tab when there is something to complete, so keyboard users are not trapped.
			const match = commandNames.find((c) => c.startsWith(value) && c !== value);
			if (match) {
				e.preventDefault();
				value = `${match} `;
			}
		}
	}
</script>

<section id="scratchpad" class="wrap section">
	<Heading id="scratchpad" note="type a command, or ask me anything" />
	<div class="card pad">
		<div class="out" bind:this={out} aria-live="polite">
			{#each lines as line}
				{#if line.command}<div class="command">✎ {line.command}</div>{/if}
				<div class="output">{line.output}</div>
			{/each}
		</div>
		<input bind:value {onkeydown} aria-label="Scratchpad command" placeholder="try: ask what are you building?" autocomplete="off" spellcheck="false" />
	</div>
	<p class="chips">{#each chips as chip}<button class="btn" onclick={() => submit(chip)}>{chip}</button>{/each}</p>
	<p class="mono mt-2">"ask" is a keyword lookup for now; the AI answer comes later.</p>
</section>

<style>
	.pad {
		margin-top: 28px;
		max-width: 860px;
		font-family: var(--mono);
		font-size: 14px;
	}
	.out {
		max-height: 340px;
		overflow-y: auto;
		white-space: pre-wrap;
		word-break: break-word;
		line-height: 1.7;
	}
	.command {
		color: var(--accent);
	}
	.output {
		color: var(--graphite);
		margin-bottom: 10px;
	}
	input {
		width: 100%;
		background: transparent;
		border-top: 1px dashed var(--graphite);
		padding-top: 10px;
		outline-offset: 4px;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 14px;
	}
</style>
