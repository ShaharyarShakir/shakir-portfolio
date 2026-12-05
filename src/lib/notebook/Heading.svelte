<script lang="ts">
	import { entryNo, sections, type SectionId } from './content';

	let { id, note, title }: { id: SectionId; note?: string; title?: string } = $props();
	const label = $derived(sections.find((s) => s.id === id)!.label);
</script>

<span class="mono">ENTRY {entryNo(id)} · {label.toUpperCase()}</span>
<h2 class="mt-2">{title ?? label}</h2>
{#if note}<p class="hand mt-1">{note}</p>{/if}
