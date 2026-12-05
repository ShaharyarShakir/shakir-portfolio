#!/usr/bin/env bash
# Build a tagged version of the portfolio into static/versions/<vN>/.
# Usage: scripts/archive-version.sh <git-tag> <vN>   (needs bun, git, python3)
set -euo pipefail

tag="$1"
v="$2"
base="/versions/$v"
root="$(git rev-parse --show-toplevel)"
out="$root/static/versions/$v"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

git -C "$root" archive "$tag" | tar -x -C "$work"
cd "$work"
export HUSKY=0

# Old sources use root-absolute URLs; point them at the archive folder.
find src -type f \( -name '*.svelte' -o -name '*.ts' -o -name '*.html' \) -print0 |
	xargs -0 sed -i -E \
		-e "s#([\"'])/images/#\1$base/images/#g" \
		-e "s#href=\"/(about|project|blog|contact)?([\"/])#href=\"$base/\1\2#g"

if [ -f svelte.config.js ] && [ -d src/routes ] && [ -f src/app.html ]; then
	# SvelteKit version: prerender it as static files under the base path.
	bun install
	bun add -d @sveltejs/adapter-static@^3
	cat > svelte.config.js <<CFG
import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default {
	preprocess: vitePreprocess(),
	kit: {
		adapter: adapter({ pages: 'dist', assets: 'dist' }),
		paths: { base: '$base', relative: false }
	}
};
CFG
	printf "export const prerender = true;\nexport const trailingSlash = 'always';\n" > src/routes/+layout.ts
	rm -rf src/routes/sitemap.xml static/versions
	bun run build
else
	# Vite single-page app using sv-router.
	sed -i "s#router()#router({ base: '$base' })#" vite.config.ts
	sed -i "s#defineConfig({#defineConfig({\n\tbase: '$base/',#" vite.config.ts
	bun install
	bun run build
	# Static hosts have no SPA fallback, so give every route its own index.html.
	for route in about project blog contact $(cd src/content/blog && ls *.md | sed 's#\(.*\)\.md#blog/\1#'); do
		mkdir -p "dist/$route"
		cp dist/index.html "dist/$route/index.html"
	done
fi

python3 -I - "$work/dist" "$v" <<'PY'
import pathlib, sys

dist, v = pathlib.Path(sys.argv[1]), sys.argv[2]
banner = (
    '<div role="note" style="position:fixed;left:0;right:0;bottom:0;z-index:2147483647;'
    'padding:10px 16px;text-align:center;background:#1c1b19;color:#f3f0e8;font:14px/1.4 monospace">'
    f'You\'re reading an older notebook ({v}). '
    '<a href="/" rel="external" data-sveltekit-reload style="color:#ff6a3d">Back to the latest →</a></div>'
)
for page in dist.rglob('*.html'):
    html = page.read_text()
    html = html.replace('<head>', '<head><meta name="robots" content="noindex">', 1)
    html = html.replace('</body>', banner + '</body>', 1)
    page.write_text(html)
PY

rm -rf "$out"
mkdir -p "$out"
cp -r dist/. "$out/"
echo "archived $tag -> static/versions/$v"
