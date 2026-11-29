// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore -- Node types are not a direct dependency.
import { execSync } from 'node:child_process';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

function commit() {
	try {
		return execSync('git rev-parse --short HEAD').toString().trim();
	} catch {
		return '';
	}
}

export default defineConfig({
	plugins: [sveltekit(), tailwindcss()],
	define: {
		__BUILD_TIME__: JSON.stringify(new Date().toISOString()),
		__COMMIT__: JSON.stringify(commit())
	}
});
