<script lang="ts">
	import type { BlogPost } from '$lib/types';
	import { formatDate } from './content';

	let { posts }: { posts: Omit<BlogPost, 'html'>[] } = $props();
</script>

<div class="grid-cards">
	{#each posts as post, i (post.slug)}
		<a class="card note" style="--tilt: {[-0.8, 0.7, -0.4][i % 3]}deg" href="/notes/{post.slug}">
			<span class="mono">{formatDate(post.date)} · {post.readingTime} min read</span>
			<h3>{post.title}</h3>
			<p class="muted">{post.description}</p>
			<p class="mt-3">{#each post.tags.slice(0, 3) as tag}<span class="tag">{tag}</span>{/each}</p>
		</a>
	{/each}
</div>

<style>
	.note {
		text-decoration: none;
		transform: rotate(var(--tilt));
		border-top: 2px dashed var(--graphite);
	}
	.note:hover {
		transform: none;
		border-color: var(--accent);
	}
	h3 {
		font-size: 22px;
		margin: 6px 0;
	}
</style>
