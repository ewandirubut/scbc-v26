// Active rate set. To publish new rates: add src/content/rates/<year>.json and point `current` at it.
import r2025 from './2025-26.json';
export const rateSets = { '2025-26': r2025 };
export const rates = r2025;
export type Rates = typeof r2025;
