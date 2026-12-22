import type { FieldFormat } from "@/features/workouts/domain/logTypes";

/**
 * Typing rules for the mobile number pad. Pure, so the keypad's behaviour is
 * testable without rendering it.
 */

const MAX_LENGTH = 7;

/** What the pad's −/+ buttons add, by field format (kg: 2.5, reps and levels: 1, time: 15 s). */
export const STEP_BY_FORMAT: Record<FieldFormat, number> = { decimal: 2.5, integer: 1, duration: 15 };

/** The draft after pressing `key`, or the same draft when the key isn't allowed there. */
export function appendKey(draft: string, key: string, format: FieldFormat): string {
  if (draft.length >= MAX_LENGTH) return draft;
  if (key === ".") {
    if (format !== "decimal" || draft.includes(".")) return draft;
    return draft === "" ? "0." : `${draft}.`;
  }
  if (key === ":") {
    if (format !== "duration" || draft.includes(":") || draft === "") return draft;
    return `${draft}:`;
  }
  return /^\d$/.test(key) ? draft + key : draft;
}

/** One −/+ step from `current`, never below zero, rounded to the step's precision. */
export function stepValue(current: number | undefined, direction: -1 | 1, step: number): number {
  const next = Math.max(0, (current ?? 0) + direction * step);
  return Math.round(next * 100) / 100;
}
