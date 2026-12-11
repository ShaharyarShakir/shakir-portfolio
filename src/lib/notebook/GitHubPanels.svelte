<script lang="ts">
	import { contact } from '$lib/data/contact';
	import { onMount } from 'svelte';
	import { github } from './github.svelte';

	const day = (iso: string) =>
		new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
	const stats = $derived([
		['repos', github.data.repos],
		['stars', github.data.stars],
		['followers', github.data.followers],
	]);

	// The prerendered page shows dates; "how long ago" is only right when counted in the browser.
	let now = $state<number>();
	onMount(() => void (now = Date.now()));
	$effect(() => {
		void github.data;
		now = Date.now();
	});

	function when(iso: string) {
		if (!now) return day(iso);
		const hours = Math.max(0, (now - Date.parse(iso)) / 3_600_000);
		if (hours < 1) return 'just now';
		if (hours < 24) return `${Math.floor(hours)}h ago`;
		if (hours < 24 * 30) return `${Math.floor(hours / 24)}d ago`;
		return `${Math.floor(hours / (24 * 30))}mo ago`;
	}
</script>

<div class="panels">
	<div class="sheet">
		<span class="tape" aria-hidden="true"></span>
		<div class="top mono">
			<span>from GitHub · {when(github.data.fetchedAt)}</span>
			<a href={contact.github} target="_blank" rel="noreferrer">@{contact.githubUser} ↗</a>
		</div>
		<dl class="stats">
			{#each stats as [label, value]}
				<div><dt class="mono">{label}</dt><dd>{value}</dd></div>
			{/each}
		</dl>
		<p class="mono">LANGUAGES ACROSS MY REPOS</p>
		<div class="bar" aria-hidden="true">
			{#each github.data.languages as language, i}
				<span class="fill-{i}" style:flex-grow={language.percent}></span>
			{/each}
		</div>
		<ul class="legend">
			{#each github.data.languages as language, i}
				<li><i class="fill-{i}" aria-hidden="true"></i>{language.name} <span class="mono">{language.percent}%</span></li>
			{/each}
		</ul>
	</div>

	<div class="log">
		<div class="title mono">
			<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
			git log --recently-pushed
		</div>
		<ol>
			{#each github.data.recent as repo}
				<li>
					<a href={repo.url} target="_blank" rel="noreferrer">{repo.name}</a>
					<span class="age">(<time datetime={repo.pushedAt}>{when(repo.pushedAt)}</time>)</span>
					<p>{repo.description ?? 'no description yet'}</p>
					{#if repo.language}
						<p class="meta">{repo.language}{repo.stars ? ` · ★ ${repo.stars}` : ''}</p>
					{/if}
				</li>
			{/each}
		</ol>
	</div>
</div>

<style>
	.panels {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
		gap: 32px;
		margin-top: 36px;
	}
	.sheet,
	.log {
		min-width: 0;
		background: var(--card);
		border: 1px solid var(--ink);
		border-radius: 4px;
	}
	.sheet {
		position: relative;
		padding: 28px clamp(16px, 2.4vw, 28px);
		box-shadow: 5px 5px 0 var(--ink);
	}
	.tape {
		position: absolute;
		top: -12px;
		left: 36px;
		width: 92px;
		height: 24px;
		background: repeating-linear-gradient(45deg, var(--tape) 0 7px, var(--grid) 7px 14px);
		transform: rotate(-4deg);
	}
	.top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 8px;
		text-transform: uppercase;
	}
	.top a {
		color: var(--ink);
		text-transform: none;
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 12px;
		margin: 22px 0 28px;
	}
	.stats div {
		display: flex;
		flex-direction: column-reverse;
		padding: 12px;
		background: var(--paper);
		border: 1px solid var(--ink);
		border-radius: 4px;
		overflow: hidden;
	}
	.stats dt {
		text-transform: uppercase;
		font-size: 11px;
	}
	dd {
		font-family: var(--serif);
		font-size: 36px;
		line-height: 1.2;
	}
	.bar {
		display: flex;
		height: 20px;
		margin: 10px 0 14px;
		border: 1px solid var(--ink);
		border-radius: 4px;
		overflow: hidden;
	}
	.bar span {
		flex-basis: 0;
	}
	.bar span + span {
		border-left: 1px solid var(--ink);
	}
	/* Four languages and "Other", told apart by ink and hatching more than by colour. */
	.fill-0 {
		background: var(--accent);
	}
	.fill-1 {
		background: var(--ink);
	}
	.fill-2 {
		background: var(--graphite);
	}
	.fill-3 {
		background: repeating-linear-gradient(45deg, var(--accent) 0 2px, var(--paper) 2px 5px);
	}
	.fill-4 {
		background: var(--paper);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 18px;
		list-style: none;
		padding: 0;
	}
	.legend i {
		display: inline-block;
		width: 11px;
		height: 11px;
		margin-right: 7px;
		border: 1px solid var(--ink);
		border-radius: 50%;
	}
	.title {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		padding: 10px 16px;
		border-bottom: 1px solid var(--grid);
	}
	.dots {
		display: flex;
		gap: 6px;
	}
	.dots i {
		width: 11px;
		height: 11px;
		border: 1px solid var(--graphite);
		border-radius: 50%;
	}
	ol {
		list-style: none;
		padding: 18px 20px 20px;
		margin: 0;
		font-family: var(--mono);
		font-size: 14px;
		line-height: 1.7;
		overflow-wrap: anywhere;
	}
	ol li {
		position: relative;
		padding-left: 20px;
	}
	ol li + li {
		margin-top: 14px;
	}
	ol li::before {
		content: '';
		position: absolute;
		left: 0;
		top: 8px;
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--accent);
	}
	ol a {
		font-weight: 500;
	}
	.age,
	.meta {
		color: var(--graphite);
	}
	.meta {
		font-size: 13px;
	}
</style>
