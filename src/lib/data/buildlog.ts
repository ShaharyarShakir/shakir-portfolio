import type { BuildLogEntry, BuildStamp } from '$lib/types/notebook';
import { profileData } from './profile';

/**
 * Text comes from the old timeline, unchanged. Stamps are drafts: confirm.
 * The old order puts 2025 above "2026 · discovered mlops"; this sorts newest first.
 */
const stamps: Record<string, BuildStamp> = {
  'building in public': 'IN PROGRESS',
  'discovered mlops': 'BUILT',
  'went deep on cloud & infra': 'BUILT',
  'started CS': 'LEARNED',
  'wrote my first line of code': 'INIT',
};

export const buildLog: BuildLogEntry[] = profileData.timeline
  .map(({ year, title, body, tags }) => ({ date: year, title, body, tags, stamp: stamps[title] }))
  .sort((a, b) => parseInt(b.date) - parseInt(a.date));
