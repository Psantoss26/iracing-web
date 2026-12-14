const DAY = 24 * 60 * 60 * 1000;
const TUESDAY = 2;

/** El calendario de series de iRacing cambia de semana los martes a las 00:00 UTC. */
export function nextWeeklyReset(now: Date): Date {
  const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const daysAhead = (TUESDAY - now.getUTCDay() + 7) % 7 || 7;
  const candidate = midnight + daysAhead * DAY;
  return new Date(candidate);
}

export type Duration = { days: number; hours: number; minutes: number; seconds: number };

export function splitDuration(ms: number): Duration {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}
