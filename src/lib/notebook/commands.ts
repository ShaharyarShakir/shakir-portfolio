import { goto } from '$app/navigation';
import { about } from '$lib/data/about';
import { contact } from '$lib/data/contact';
import { buildLog } from '$lib/data/buildlog';
import { stack } from '$lib/data/stack';
import { entries, sections } from './content';
import { site } from './site.svelte';
import { theme } from './theme.svelte';

export const commandNames = [
	'help', 'about', 'stack', 'projects', 'open', 'log', 'contact', 'goto', 'theme', 'tldr', 'ask', 'clear',
];

const help = [
	'about              who I am',
	'stack              the seven layers',
	'projects           list project slugs',
	'open <slug>        open a project page',
	'log                build log',
	'contact            how to reach me',
	'goto <section>     jump to a section',
	'theme <mode>       light | dark | auto',
	'tldr               recruiter mode',
	'ask <question>     search my notebook',
	'clear              wipe the pad',
].join('\n');

/** Local keyword lookup over my own content, until /api/ask exists. */
function ask(question: string) {
	const stop = new Set(['what', 'your', 'you', 'are', 'the', 'about', 'tell', 'have', 'with', 'and', 'did', 'does', 'how', 'any', 'project', 'projects', 'work']);
	const words = question.toLowerCase().match(/[a-z0-9+#]{2,}/g)?.filter((w) => !stop.has(w)) ?? [];
	const docs = [
		...entries.map((e) => ({
			src: e.title,
			text: e.description,
			hay: `${e.title} ${e.description} ${e.layer} ${e.also.join(' ')} ${e.techs.map((t) => t.label).join(' ')}`,
		})),
		...buildLog.map((b) => ({ src: `build log ${b.date}`, text: b.body, hay: `${b.title} ${b.body} ${b.tags.join(' ')}` })),
		{ src: 'about', text: about.bio, hay: `${about.bio} who are you availability internship location` },
	];
	const scored = docs
		.map((d) => {
			const hay = new Set(d.hay.toLowerCase().match(/[a-z0-9+#]{2,}/g));
			return { ...d, score: words.filter((w) => hay.has(w)).length };
		})
		.filter((d) => d.score > 0)
		.sort((a, b) => b.score - a.score)
		.slice(0, 2);
	if (!scored.length) return "I don't have that in my notebook yet.";
	return scored.map((d) => `${d.text}\n  ↳ source: ${d.src}`).join('\n\n');
}

/** Returns the text to print. `clear` is handled by the caller. */
export function run(input: string): string {
	const [name, ...rest] = input.trim().split(/\s+/);
	const arg = rest.join(' ');
	switch (name.toLowerCase()) {
		case 'help':
			return help;
		case 'about':
			return about.bio;
		case 'stack':
			return stack.map((l, i) => `0${i + 1} ${l.label}: ${l.tools.join(', ') || 'to be added'}`).reverse().join('\n');
		case 'projects':
			return entries.map((e) => e.slug).join('\n');
		case 'open': {
			const entry = entries.find((e) => e.slug === arg);
			if (!entry) return `no project "${arg}". try: projects`;
			goto(`/projects/${entry.slug}`);
			return `opening ${entry.title}…`;
		}
		case 'log':
			return buildLog.map((b) => `${b.date}  ${b.title}`).join('\n');
		case 'contact':
			return `email     ${contact.email}\ngithub    ${contact.github}\nlinkedin  ${contact.linkedin}`;
		case 'goto': {
			const section = sections.find((s) => s.id === arg);
			if (!section) return `sections: ${sections.map((s) => s.id).join(', ')}`;
			goto(`/#${section.id}`);
			return `turning to ${section.label}…`;
		}
		case 'theme':
			if (arg !== 'light' && arg !== 'dark' && arg !== 'auto') return 'usage: theme light|dark|auto';
			theme.set(arg);
			return `theme: ${arg}`;
		case 'tldr':
			site.setTldr(true);
			return 'recruiter mode on';
		case 'ask':
			return arg ? ask(arg) : 'usage: ask <question>';
		default:
			return `unknown command "${name}". try: help`;
	}
}
