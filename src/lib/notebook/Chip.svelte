<svg viewBox="0 0 320 240" role="img" aria-label="Sketch of a CPU chip" class="w-full" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-linejoin="round">
	<path d="M160 50 L290 125 L160 200 L30 125 Z" fill="var(--card)" />
	<path d="M30 125 V143 L160 218 L290 143 V125 M160 200 V218" />
	<path d="M160 78 L224 115 L160 152 L96 115 Z" fill="var(--ink)" />
	<path d="M96 115 V125 L160 162 L224 125 V115" />
	{#each [0, 1, 2, 3, 4] as i}
		<path d="M{52 + i * 22} {138 + i * 13} l-24 14 M{268 - i * 22} {138 + i * 13} l24 14 M{52 + i * 22} {112 - i * 13} l-24 -14 M{268 - i * 22} {112 - i * 13} l24 -14" />
	{/each}
</svg>
