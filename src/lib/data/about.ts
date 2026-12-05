import type { AboutData } from '$lib/types/notebook';
import { profileData } from './profile';

export const about: AboutData = {
  name: profileData.name,
  initials: 'SS',
  title: 'DevOps · Full-Stack · AI · Web · Mobile · MLOps · Systems Engineer',
  tagline: 'I sketch it, build it, and ship it, at every layer of the stack.',
  bio: profileData.lead,
  location: 'Pakistan',
  // Phrases of the bio that get pencil underlines.
  underline: ['CS student and hands-on builder', 'DevOps, MLOps, Full-Stack Web, and React Native', 'shipping real things'],
  photo: '/images/avatar-cutout.png',
  availability: 'Remote roles & Internships',
  graduationYear: 2028,
  university: 'KFUEIT',
  codingSince: null,
  resume: '/resume.pdf',
};

/** "How I think about building", from the current projects page. */
export const principles = [
  { title: "solve a real problem", body: "every project starts with a problem worth solving — not a stack worth showing off. the tech follows the need." },
  { title: "ship fast, iterate faster", body: "a working v1 beats a perfect v0. i get something live early, then refine based on real feedback." },
  { title: "own the full stack", body: "from infra to ui — i care about how it's deployed as much as how it looks. no black boxes." },
];
