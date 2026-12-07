/**
 * The game day does not change at 00:00 UTC but at 05:00 UTC, which is midnight in the US East (winter time)
 * and 06:00 in Poland (winter time). A "day key" is the calendar date in that shifted clock.
 */
export const NIGHT_HOUR_UTC = 5;

export function gameDayKey(date: Date): string {
  return new Date(date.getTime() - NIGHT_HOUR_UTC * 3_600_000).toISOString().slice(0, 10);
}

/** The moment a day key ends (the next night is resolved), as an ISO time. */
export function dayEndsAt(dayKey: string): string {
  return new Date(Date.parse(`${dayKey}T00:00:00Z`) + 86_400_000 + NIGHT_HOUR_UTC * 3_600_000).toISOString();
}

/** The moment a day key starts. */
export function dayStartsAt(dayKey: string): string {
  return new Date(Date.parse(`${dayKey}T00:00:00Z`) + NIGHT_HOUR_UTC * 3_600_000).toISOString();
}
