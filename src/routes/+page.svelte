<script lang="ts">
	import { about } from '$lib/data/about';
	import { contact, SITE_URL } from '$lib/data/contact';
	import About from '$lib/notebook/About.svelte';
	import BuildLog from '$lib/notebook/BuildLog.svelte';
	import CommitCity from '$lib/notebook/CommitCity.svelte';
	import Cover from '$lib/notebook/Cover.svelte';
	import Credentials from '$lib/notebook/Credentials.svelte';
	import Heading from '$lib/notebook/Heading.svelte';
	import Journey from '$lib/notebook/Journey.svelte';
	import Letter from '$lib/notebook/Letter.svelte';
	import NoteList from '$lib/notebook/NoteList.svelte';
	import Notebooks from '$lib/notebook/Notebooks.svelte';
	import ProjectSpread from '$lib/notebook/ProjectSpread.svelte';
	import Scratchpad from '$lib/notebook/Scratchpad.svelte';
	import Stack from '$lib/notebook/Stack.svelte';
	import { getAllPosts } from '$lib/utils/blog';
	import SEO from '$lib/notebook/SEO.svelte';

	const latest = getAllPosts().slice(0, 3);
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'Person',
		name: about.name,
		jobTitle: 'CS student and engineer',
		sameAs: [contact.github, contact.linkedin],
	};
</script>

<SEO ogImage="{SITE_URL}/images/avatar-paper.jpg" canonicalUrl={SITE_URL} {jsonLd} />

<Cover />
<About />
<Stack />
<Journey />
<section id="projects" class="wrap section">
	<Heading id="projects" note="things I've built, sketched first" />
	<ProjectSpread />
</section>
<BuildLog />
<Credentials />
<CommitCity />
<section id="notes" class="wrap section">
	<Heading id="notes" note="latest three" />
	<NoteList posts={latest} />
	<p class="mt-6"><a class="btn" href="/notes">all field notes →</a></p>
</section>
<Scratchpad />
<Notebooks />
<Letter />
