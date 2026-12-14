// src/data/projects/index.ts
import { ProjectComprehensive } from '../types';
import { CHAI_PROJECT_DATA } from './chai-meritz-2611';
import { CRABIT_PROJECT_DATA } from './crabit-korea';
import { ANIARA_PROJECT_DATA } from './aniara';
import { PUFFY_PROJECT_DATA } from './puffy';

export { CHAI_PROJECT_DATA } from './chai-meritz-2611';
export { CRABIT_PROJECT_DATA } from './crabit-korea';
export { ANIARA_PROJECT_DATA } from './aniara';
export { PUFFY_PROJECT_DATA } from './puffy';

const RAW_PROJECTS: ProjectComprehensive[] = [
  PUFFY_PROJECT_DATA,
  ANIARA_PROJECT_DATA,
  CRABIT_PROJECT_DATA,
  CHAI_PROJECT_DATA,
];

// Newest-first ordering by createdAt (descending) — Tab 1 / Default is always the newest project
export const SHOWCASE_PROJECTS: ProjectComprehensive[] = [...RAW_PROJECTS].sort(
  (a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
);
