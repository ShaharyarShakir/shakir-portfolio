<script lang="ts">
	import { entries } from './content';
	import ProjectCard from './ProjectCard.svelte';
	import ProjectSheets from './ProjectSheets.svelte';
</script>

<div class="sheets-only"><ProjectSheets {entries} /></div>
<div class="grid-cards cards-only">
	{#each entries as entry (entry.slug)}
		<ProjectCard {entry} />
	{/each}
</div>

<svelte:head>
	<noscript><style>.cards-only { display: grid !important; } .sheets-only { display: none !important; }</style></noscript>
</svelte:head>

<style>
	/* The card grid is for readers without JavaScript. */
	.cards-only {
		display: none !important;
	}
</style>
