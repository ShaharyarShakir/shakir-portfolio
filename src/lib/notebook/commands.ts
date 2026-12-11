import { goto } from '$app/navigation';
import { about } from '$lib/data/about';
import { generalAnswers, topicAnswers } from '$lib/data/answers';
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
	'ask <question>     ask me something',
	'clear              wipe the pad',
].join('\n');

const find = (list: typeof topicAnswers, question: string) => list.find((a) => a.match.test(question))?.answer;

/** Projects and build log entries that name a tool in the question. */
function lookup(question: string) {
	const words = question.match(/[a-z0-9+#]{2,}/g) ?? [];
	const docs = [
		...entries.map((e) => ({ src: e.title, text: e.description, tags: [e.title, ...e.techs.map((t) => t.label)] })),
		...buildLog.map((b) => ({ src: `build log ${b.date}`, text: b.body, tags: b.tags })),
	];
	return docs
		.filter((d) => {
			const tags = new Set(d.tags.join(' ').toLowerCase().match(/[a-z0-9+#]{2,}/g));
			return words.some((w) => !['ai', 'full', 'stack'].includes(w) && tags.has(w));
		})
		.slice(0, 2)
		.map((d) => `${d.text}\n  ↳ source: ${d.src}`)
		.join('\n\n');
}

function ask(question: string) {
	const q = question.toLowerCase();
	return (
		find(topicAnswers, q) ||
		lookup(q) ||
		find(generalAnswers, q) ||
		`I don't have that in my notebook yet. Write to me: ${contact.email}`
	);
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
			// Anything that reads like a sentence is a question, with or without "ask".
			if (rest.length || name.endsWith('?')) return ask(input);
			return `unknown command "${name}". try: help`;
	}
}
