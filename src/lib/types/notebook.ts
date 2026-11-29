export type Layer = 'systems' | 'full-stack' | 'web' | 'mobile' | 'ai' | 'mlops' | 'devops';

export interface AboutData {
  name: string;
  initials: string;
  title: string;
  tagline: string;
  bio: string;
  location: string;
  photo: string;
  email: string;
  github: string;
  linkedin: string;
  availability: string;
  graduationYear: number;
  /** null = not in the old site; waiting for Shaharyar. */
  university: string | null;
  codingSince: string | null;
  domain: string | null;
  resume: string | null;
}

export interface StackLayer {
  id: Layer;
  label: string;
  tools: string[];
}

export type BuildStamp = 'IN PROGRESS' | 'BUILT' | 'SHIPPED' | 'LEARNED' | 'MERGED' | 'WON' | 'INIT';

export interface BuildLogEntry {
  date: string;
  title: string;
  body: string;
  tags: string[];
  stamp: BuildStamp;
}

export interface Credential {
  title: string;
  issuer: string;
  date: string;
  kind: 'win' | 'talk' | 'certification';
  learned: string;
  link: string;
}

export interface NotebookVersion {
  id: string;
  title: string;
  date: string;
  tag: string;
  url: string;
  screenshot: string;
  changes: string[];
}

export interface ProjectSketch {
  slug: string;
  /** Matches `title` in projects.ts. */
  title: string;
  layer: Layer;
  also: Layer[];
  nodes: string[];
  edges: [from: string, to: string][];
  /** false = drafted from the card text; Shaharyar has not confirmed it. */
  confirmed: boolean;
}
