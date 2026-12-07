export const XP_THRESHOLDS = [0, 30, 90, 180, 320] as const;

/** Cumulative XP needed for the next level, or null at the last defined level. */
export function xpToNextLevel(level: number): number | null {
  return level < XP_THRESHOLDS.length ? (XP_THRESHOLDS[level] ?? null) : null;
}
