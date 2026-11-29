<script lang="ts">
	import { SITE_URL } from '$lib/data/contact';
	import NoteList from '$lib/notebook/NoteList.svelte';
	import { getAllPosts } from '$lib/utils/blog';
	import SEO from '../../components/SEO.svelte';

	const posts = getAllPosts();
	const topicOf = (slug: string) => slug.split('-')[0];
	const topics = ['all', ...new Set(posts.map((p) => topicOf(p.slug)))];
	let topic = $state('all');
	const shown = $derived(posts.filter((p) => topic === 'all' || topicOf(p.slug) === topic));
</script>

<SEO title="Field notes" description="Technical notes by Shaharyar Shakir." canonicalUrl="{SITE_URL}/notes" />

<section class="wrap section">
	<span class="mono">THE NOTEBOOK · WRITING</span>
	<h2 class="mt-2">Field notes</h2>
	<div class="flex flex-wrap gap-2 mt-6" role="group" aria-label="Filter notes by topic">
		{#each topics as t}
			<button class="btn" aria-pressed={topic === t} onclick={() => (topic = t)}>{t}</button>
		{/each}
	</div>
	<p class="mono mt-4">{shown.length} of {posts.length} notes</p>
	<NoteList posts={shown} />
</section>
