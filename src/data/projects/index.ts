// src/data/projects/index.ts
import { ProjectComprehensive } from '../types';
import { CHAI_PROJECT_DATA } from './chai-meritz-2611';
import { CRABIT_PROJECT_DATA } from './crabit-korea';
import { ANIARA_PROJECT_DATA } from './aniara';
import { PUFFY_PROJECT_DATA } from './puffy';
import { WEMADE_ANIPANG3_PROJECT_DATA } from './wemade-anipang3';

export { CHAI_PROJECT_DATA } from './chai-meritz-2611';
export { CRABIT_PROJECT_DATA } from './crabit-korea';
export { ANIARA_PROJECT_DATA } from './aniara';
export { PUFFY_PROJECT_DATA } from './puffy';
export { WEMADE_ANIPANG3_PROJECT_DATA } from './wemade-anipang3';

const RAW_PROJECTS: ProjectComprehensive[] = [
  WEMADE_ANIPANG3_PROJECT_DATA,
  PUFFY_PROJECT_DATA,
  ANIARA_PROJECT_DATA,
  CRABIT_PROJECT_DATA,
  CHAI_PROJECT_DATA,
];

// Set to a project id (e.g. 'aniara', 'chai-meritz-2611') to pin it as the default landing video,
// or null to automatically default to the newest project by createdAt.
export const DEFAULT_PROJECT_ID: string | null = 'aniara';

// Newest-first ordering by createdAt (descending) — Tab 1 / Default is always the newest project
const SORTED_PROJECTS: ProjectComprehensive[] = [...RAW_PROJECTS].sort(
  (a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
);

// Pin DEFAULT_PROJECT_ID to index 0 when set so Chapter 01, Tabs, Navbar, and Lobby align
export const SHOWCASE_PROJECTS: ProjectComprehensive[] = (() => {
  if (!DEFAULT_PROJECT_ID) return SORTED_PROJECTS;
  const pinnedIdx = SORTED_PROJECTS.findIndex((p) => p.id === DEFAULT_PROJECT_ID);
  if (pinnedIdx <= 0) return SORTED_PROJECTS;
  const pinned = SORTED_PROJECTS[pinnedIdx];
  return [
    pinned,
    ...SORTED_PROJECTS.slice(0, pinnedIdx),
    ...SORTED_PROJECTS.slice(pinnedIdx + 1),
  ];
})();
