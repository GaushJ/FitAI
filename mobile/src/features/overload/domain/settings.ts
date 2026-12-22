/** How the next session should beat the last one. */
export type OverloadMode = "weight" | "sets";

/** 0 = Monday … 6 = Sunday. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface OverloadSettings {
  enabled: boolean;
  mode: OverloadMode;
  /** Added to every working set in "weight" mode. */
  stepKg: number;
  /** Reminder time, minutes after midnight. */
  minutes: number;
  /** Routine id → the weekdays it's trained. */
  schedule: Record<string, Weekday[]>;
}

export const WEIGHT_STEPS_KG = [1, 2.5, 5] as const;
export const TIME_STEP_MINUTES = 15;
const DAY_MINUTES = 24 * 60;

export const DEFAULT_OVERLOAD_SETTINGS: OverloadSettings = {
  enabled: false,
  mode: "weight",
  stepKg: 2.5,
  minutes: 7 * 60,
  schedule: {},
};

export const WEEKDAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"] as const;
export const WEEKDAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export const WEEKDAYS: readonly Weekday[] = [0, 1, 2, 3, 4, 5, 6];

export function toggleWeekday(settings: OverloadSettings, routineId: string, day: Weekday): OverloadSettings {
  const days = settings.schedule[routineId] ?? [];
  const next = days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort((a, b) => a - b);
  return { ...settings, schedule: { ...settings.schedule, [routineId]: next } };
}

/** Moves the reminder time by `steps` × 15 minutes, wrapping round midnight. */
export const shiftMinutes = (minutes: number, steps: number) =>
  (((minutes + steps * TIME_STEP_MINUTES) % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;

export function formatTimeOfDay(minutes: number): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

/** Our Monday-first weekday as the notification trigger's 1 = Sunday … 7 = Saturday. */
export const toTriggerWeekday = (day: Weekday) => ((day + 1) % 7) + 1;

/** Today as a Monday-first weekday. */
export const weekdayOf = (date: Date) => ((date.getDay() + 6) % 7) as Weekday;
