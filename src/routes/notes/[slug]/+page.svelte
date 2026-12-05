<script lang="ts">
	import { SITE_URL } from '$lib/data/contact';
	import { formatDate } from '$lib/notebook/content';
	import SEO from '../../../components/SEO.svelte';

	let { data } = $props();
	const post = $derived(data.post);

	// Code blocks come from rendered Markdown, so their copy buttons are handled by delegation.
	async function copy(e: MouseEvent) {
		const button = (e.target as HTMLElement).closest<HTMLButtonElement>('.copy-btn');
		if (!button) return;
		await navigator.clipboard.writeText(decodeURIComponent(button.dataset.code ?? ''));
		const label = button.querySelector('span')!;
		label.textContent = 'copied';
		setTimeout(() => (label.textContent = 'copy'), 2000);
	}
</script>

<SEO
	title={post.title}
	description={post.description}
	type="article"
	canonicalUrl="{SITE_URL}/notes/{post.slug}"
	jsonLd={{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, datePublished: post.date, author: { '@type': 'Person', name: 'Shaharyar Shakir' } }}
/>

<article class="wrap section">
	<a class="mono" href="/notes">← all field notes</a>
	<p class="mono mt-6">{formatDate(post.date)} · {post.readingTime} min read</p>
	<h2 class="max-w-3xl">{post.title}</h2>
	<p class="muted mt-3 max-w-2xl">{post.description}</p>
	<p class="mt-4 mb-8">{#each post.tags as tag}<span class="tag">{tag}</span>{/each}</p>
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="prose" onclick={copy}>{@html post.html}</div>
	<p class="mt-10"><a class="btn primary" href="/notes/{data.next.slug}">next note →</a></p>
</article>
