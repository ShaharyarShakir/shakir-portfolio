import { about } from './about';
import { contact, SITE_URL } from './contact';

/**
 * Answers for the scratchpad's "ask", approved by Shaharyar. This is not an AI.
 * `match` is tested against the lower-cased question; the first hit wins, so keep specific topics first.
 */
export const topicAnswers: { match: RegExp; answer: string }[] = [
	{
		match: /\bcrux\b|package manager/,
		answer:
			'My package manager for C and C++. The point is that the same project builds the same way every time, with versions you can trust and a lockfile that records them. I wrote it in Rust.',
	},
	{
		match: /\bvmgen\b|virtual machines?/,
		answer:
			'My tool for giving each project its own small virtual machine. One command reads the project, shows a plan and has the machine ready in seconds. The code stays in its folder and everything else runs inside, away from my own files.',
	},
	{ match: /\b(resume|résumé|cv)\b/, answer: `Here it is: ${SITE_URL}${about.resume}` },
	{
		match: /\b(devops|ci ?\/? ?cd|pipelines?|deploy\w*|infra\w*|kubernetes|docker|cloud|github actions)\b/,
		answer:
			'I like getting a change from a commit to a running service without hand-holding it. The same goes for my own machine: vmgen gives each project its own small virtual machine, so setting one up is a single command and one project can’t touch another’s files.',
	},
	{
		match: /\b(contact|e-?mail|reach|github|linkedin|in touch|message you)\b/,
		answer: `email     ${contact.email}\ngithub    ${contact.github}\nlinkedin  ${contact.linkedin}`,
	},
	{
		match: /\b(best|favou?rite|recommend\w*)\b|\bprojects?\b.*\bfirst\b|look at first|which project/,
		answer:
			'Depends what you care about. For systems work, Crux. For infrastructure, vmgen. For AI, Document Copilot.',
	},
];

/** Tried after a question about a particular tool has had its chance to find the project that uses it. */
export const generalAnswers: typeof topicAnswers = [
	{
		match: /\b(study\w*|university|college|degree|graduat\w*|education|kfueit)\b/,
		answer: `BS Computer Science at ${about.university}, graduating in ${about.graduationYear}.`,
	},
	{
		match: /\b(when|how long)\b.*\b(start\w*|cod(e|ing)|program\w*)\b/,
		answer: 'In 2023, with web development.',
	},
	{
		match: /\b(available|availability|hir(e|ing)|intern\w*|jobs?|open to|remote|opportunit\w*)\b/,
		answer: 'Yes, I’m looking for remote roles and internships.',
	},
	{
		match: /\bwho (are|r) (you|u)\b|about (you|yourself)|introduce|your name/,
		answer: 'I’m Shaharyar, a CS student and hands-on builder based in Pakistan.',
	},
	{
		match: /\b(built|build\w*|made|projects?|portfolio)\b/,
		answer:
			'Things that take a messy job and make it manageable: managing C and C++ dependencies, giving each project its own machine, getting answers with sources out of long company filings. Type “projects” to open them.',
	},
	{
		match: /\b(you do|work(ing)? on|your work|skills?|engineer\w*)\b/,
		answer:
			'I build things end to end, from the system underneath to the screen on top, including the parts people don’t see: how software is built, shipped and kept running. I care how it’s deployed as much as how it looks.',
	},
];
