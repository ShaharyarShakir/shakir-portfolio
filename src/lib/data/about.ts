import type { AboutData } from '$lib/types/notebook';
import { profileData } from './profile';

export const about: AboutData = {
  name: profileData.name,
  initials: 'SS',
  title: 'DevOps · Full-Stack · AI · Web · Mobile · MLOps · Systems Engineer',
  tagline: 'I sketch it, build it, and ship it, at every layer of the stack.',
  bio: profileData.lead,
  location: 'Pakistan',
  photo: '/images/avatar-cutout.png',
  // Copied as published. The "@email.com" domain looks wrong: confirm.
  email: 'shakirshaharyar125@email.com',
  github: profileData.github,
  linkedin: profileData.linkedin,
  availability: 'Remote roles & Internships',
  graduationYear: 2028,
  university: null,
  codingSince: null,
  domain: null,
  resume: null,
};

/** "How I think about building", from the current projects page. */
export const principles = [
  { title: "solve a real problem", body: "every project starts with a problem worth solving — not a stack worth showing off. the tech follows the need." },
  { title: "ship fast, iterate faster", body: "a working v1 beats a perfect v0. i get something live early, then refine based on real feedback." },
  { title: "own the full stack", body: "from infra to ui — i care about how it's deployed as much as how it looks. no black boxes." },
];
