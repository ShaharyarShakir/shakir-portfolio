<script lang="ts">
	import { SITE_URL } from '$lib/data/contact';
	import Projects from '$lib/notebook/Projects.svelte';
	import SEO from '../../components/SEO.svelte';
</script>

<SEO title="Projects" description="Projects built by Shaharyar Shakir." canonicalUrl="{SITE_URL}/projects" />

<section class="wrap section">
	<span class="mono">THE NOTEBOOK · INDEX OF PROJECTS</span>
	<h2 class="mt-2">Selected entries</h2>
	<Projects />
</section>
