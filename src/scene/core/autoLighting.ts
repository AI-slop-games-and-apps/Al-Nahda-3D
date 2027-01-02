import type { LightingPreset } from './types';

export const AUTO_NIGHT_MODE_STORAGE_KEY = 'al_nahda_auto_night_mode_v1';

/** Local hour (24h) when Auto Night Mode switches to night lighting (7:00 PM). */
export const AUTO_NIGHT_START_HOUR = 19;

/** Local hour (24h) when Auto Night Mode returns to daytime lighting (6:00 AM). */
export const AUTO_NIGHT_END_HOUR = 6;

/**
 * Parses a persisted localStorage value for Auto Night Mode.
 * Defaults to `true` when unset so the app automatically switches at night out of the box.
 */
export function parseAutoNightModeSetting(raw: string | null | undefined): boolean {
  if (raw === '0' || raw === 'false') return false;
  if (raw === '1' || raw === 'true') return true;
  return true;
}

/**
 * Returns `true` during local nighttime hours (19:00 through 05:59).
 */
export function isLocalNightTime(date: Date = new Date()): boolean {
  const hour = date.getHours();
  return hour >= AUTO_NIGHT_START_HOUR || hour < AUTO_NIGHT_END_HOUR;
}

/**
 * Resolves the target lighting preset for Auto Night Mode at the given local time.
 * - Night hours (7 PM – 6 AM): always returns `'night'`.
 * - Daytime hours (6 AM – 7 PM): restores `preferredDayPreset` (default `'noon'`) if currently `'night'`,
 *   otherwise keeps the user's current daytime preset (`'noon'` or `'sunset'`).
 */
export function resolveAutoNightLighting(
  currentPreset: LightingPreset,
  date: Date = new Date(),
  preferredDayPreset: 'noon' | 'sunset' = 'noon',
): LightingPreset {
  if (isLocalNightTime(date)) {
    return 'night';
  }
  return currentPreset === 'night' ? preferredDayPreset : currentPreset;
}
