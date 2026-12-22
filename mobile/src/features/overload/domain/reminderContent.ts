import { formatNumber } from "@/features/workouts/domain/format";
import { targetChangePercent, type RoutineTarget } from "@/features/overload/domain/overloadTarget";
import type { OverloadMode } from "@/features/overload/domain/settings";

export interface ReminderContent {
  title: string;
  body: string;
}

const kg = (value: number) => `${formatNumber(Math.round(value))} kg`;

/** The notification for a routine's day, e.g. "Push Day today: beat 4,145 kg". */
export function reminderContent(target: RoutineTarget, mode: OverloadMode, stepKg: number): ReminderContent {
  const { name } = target.routine;
  if (target.exercises.length === 0) {
    return { title: `${name} today: first time`, body: `No ${name} logged yet. Log it today to set your baseline.` };
  }

  const how =
    mode === "weight"
      ? `+${formatNumber(stepKg)} kg on every working set, same reps`
      : "one more set on each exercise at last time’s weight and reps";
  if (target.lastVolumeKg === 0) {
    return { title: `${name} today`, body: `Beat last time: ${how}. Tap to see each exercise.` };
  }
  return {
    title: `${name} today: beat ${kg(target.lastVolumeKg)}`,
    body: `Aim for ${kg(target.targetVolumeKg)} (+${targetChangePercent(target)}%): ${how}. Tap to see each exercise.`,
  };
}
