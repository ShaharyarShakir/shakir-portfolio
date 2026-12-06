import { json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import type { RequestHandler } from './$types';

export const prerender = false;

/** Formspree form ids are public by design; set FORMSPREE_ENDPOINT to override. */
const DEFAULT_ENDPOINT = 'https://formspree.io/f/xykaoknk';

const LIMITS = { name: 100, email: 254, message: 5000 };
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 3;

/** Per-isolate and best effort: it stops floods from one visitor, not a determined attacker. */
const recent = new Map<string, number[]>();

function limited(ip: string, now: number) {
	const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
	if (hits.length >= MAX_PER_WINDOW) {
		recent.set(ip, hits);
		return true;
	}
	hits.push(now);
	recent.set(ip, hits);
	if (recent.size > 1000) for (const [k, v] of recent) if (!v.some((t) => now - t < WINDOW_MS)) recent.delete(k);
	return false;
}

const fail = (error: string, status: number) => json({ success: false, error }, { status });

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	let body: Record<string, unknown>;
	try {
		body = await request.json();
	} catch {
		return fail('That request was not valid.', 400);
	}

	// Bots fill the hidden field; pretend it worked so they learn nothing.
	if (typeof body.website === 'string' && body.website) return json({ success: true });

	const name = String(body.name ?? '').trim();
	const email = String(body.email ?? '').trim();
	const message = String(body.message ?? '').trim();

	if (!name || !email || !message) return fail('Name, email and message are required.', 400);
	if (!/^\S+@\S+\.\S+$/.test(email)) return fail('That email looks off.', 400);
	if (name.length > LIMITS.name || email.length > LIMITS.email || message.length > LIMITS.message)
		return fail('That letter is too long.', 413);

	if (limited(getClientAddress(), Date.now())) return fail('Too many letters from you just now. Try again later.', 429);

	try {
		const res = await fetch(env.FORMSPREE_ENDPOINT || DEFAULT_ENDPOINT, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
			body: JSON.stringify({ name, email, message })
		});
		if (res.ok) return json({ success: true });
	} catch {
		// Fall through to the same message; the draft stays in the browser.
	}
	return fail('The letter did not go through.', 502);
};
